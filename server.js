'use strict';
require('dotenv').config();
const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const axios    = require('axios');
const nodemailer = require('nodemailer');
const cron     = require('node-cron');
const Database = require('better-sqlite3');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

let pdfParse, mammoth;
try { pdfParse = require('pdf-parse'); } catch (_) {}
try { mammoth  = require('mammoth');   } catch (_) {}

const app  = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'brief-dev-secret-CHANGE-IN-PRODUCTION';
const DATA_DIR   = process.env.DATA_DIR || __dirname;

// ─── Database ─────────────────────────────────────────────────
const db = new Database(path.join(DATA_DIR, 'brief.db'));
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT DEFAULT '',
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    headline TEXT DEFAULT '',
    experience_years INTEGER DEFAULT 0,
    cv_text TEXT DEFAULT '',
    cv_filename TEXT DEFAULT '',
    cv_skills TEXT DEFAULT '[]',
    cv_titles TEXT DEFAULT '[]',
    onboarding_complete INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    roles TEXT DEFAULT '[]',
    seniority TEXT DEFAULT '["Senior","Staff+"]',
    work_type TEXT DEFAULT '["Full-time"]',
    min_salary INTEGER DEFAULT 80000,
    salary_currency TEXT DEFAULT 'EUR',
    must_have_skills TEXT DEFAULT '[]',
    nice_to_have_skills TEXT DEFAULT '[]',
    exclude_industries TEXT DEFAULT '[]',
    company_sizes TEXT DEFAULT '[]',
    cities TEXT DEFAULT '[]',
    remote_policy TEXT DEFAULT '["Remote (EU)","Remote (Global)"]',
    relocation TEXT DEFAULT 'No',
    visa_sponsorship INTEGER DEFAULT 0,
    digest_email TEXT DEFAULT '',
    digest_time TEXT DEFAULT '08:00',
    digest_timezone TEXT DEFAULT 'Europe/Berlin',
    digest_days TEXT DEFAULT '["Mon","Tue","Wed","Thu","Fri"]',
    digest_max_jobs INTEGER DEFAULT 10,
    digest_enabled INTEGER DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS jobs_cache (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT DEFAULT '',
    remote INTEGER DEFAULT 0,
    salary_text TEXT DEFAULT '',
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency TEXT DEFAULT 'USD',
    url TEXT NOT NULL,
    description TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    posted_at TEXT,
    fetched_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS user_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    job_id TEXT NOT NULL,
    status TEXT DEFAULT 'new',
    match_score INTEGER DEFAULT 0,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, job_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// ─── Auth middleware ──────────────────────────────────────────
const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    req.userId = jwt.verify(token, JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// ─── CV Parsing ───────────────────────────────────────────────
const KNOWN_SKILLS = [
  'JavaScript','TypeScript','React','Vue','Angular','Node','Node.js','Express',
  'Python','Django','Flask','FastAPI','Ruby','Rails','PHP','Laravel',
  'Java','Spring','Kotlin','Swift','Go','Rust','C++','C#','.NET',
  'PostgreSQL','MySQL','SQLite','MongoDB','Redis','Elasticsearch',
  'AWS','GCP','Azure','Docker','Kubernetes','Terraform',
  'GraphQL','REST','gRPC','Kafka','WebSockets',
  'Git','CI/CD','GitHub Actions','Jenkins',
  'Figma','TailwindCSS','Sass','CSS','HTML',
  'Webpack','Vite','Next.js','Nuxt','Remix','Svelte',
  'tRPC','Prisma','Sequelize','TypeORM',
  'Supabase','Firebase','Vercel','Netlify',
  'Linux','Bash','Agile','Scrum','TDD',
  'React Native','Flutter','iOS','Android',
  'Machine Learning','ML','AI','NLP','TensorFlow','PyTorch',
  'Stripe','Twilio','SendGrid',
];

function extractSkills(text) {
  return KNOWN_SKILLS.filter(s =>
    new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)
  );
}
function extractName(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 8)) {
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && words.every(w => /^[A-Z][a-z]{1,20}$/.test(w))) return line;
  }
  return lines[0]?.slice(0, 60) || '';
}
function extractTitles(text) {
  const titles = new Set();
  const senior = ['senior','staff','principal','lead','head','director','vp','chief','junior','mid'];
  const roles  = ['engineer','developer','architect','manager','designer','scientist','devops','sre','full-stack','frontend','backend'];
  for (const line of text.split('\n')) {
    const l = line.toLowerCase().trim();
    if ((senior.some(w => l.includes(w)) || roles.some(w => l.includes(w))) && line.length > 4 && line.length < 80) {
      const clean = line.replace(/\d{4}.*/, '').replace(/[@|·•]/g, '').trim();
      if (clean.length > 4 && clean.length < 60) titles.add(clean);
    }
  }
  return [...titles].slice(0, 5);
}
function extractYears(text) {
  let months = 0;
  const cur  = new Date().getFullYear();
  const seen = new Set();
  for (const m of text.matchAll(/(\d{4})\s*[-–—]\s*(\d{4}|present|current|now)/gi)) {
    if (seen.has(m[0])) continue; seen.add(m[0]);
    const s = parseInt(m[1]);
    const e = /present|current|now/i.test(m[2]) ? cur : parseInt(m[2]);
    if (s >= 1990 && s <= cur && e >= s && e <= cur + 1) months += (e - s) * 12;
  }
  return Math.min(Math.round(months / 12), 35);
}
async function parseFileBuffer(buf, mime) {
  try {
    if (mime === 'application/pdf' && pdfParse) return (await pdfParse(buf)).text;
    if ((mime.includes('word') || mime.includes('openxmlformats')) && mammoth)
      return (await mammoth.extractRawText({ buffer: buf })).value;
  } catch (e) { console.warn('Parse error:', e.message); }
  return buf.toString('utf-8');
}

// ─── Job Sources ─────────────────────────────────────────────
const parseSalMin = (t) => { if (!t) return null; const n = t.replace(/k/gi,'000').match(/\d+/g)?.map(Number).filter(n=>n>1000); return n?.length ? Math.min(...n) : null; };
const parseSalMax = (t) => { if (!t) return null; const n = t.replace(/k/gi,'000').match(/\d+/g)?.map(Number).filter(n=>n>1000); return n?.length ? Math.max(...n) : null; };
const detCur = (t) => !t ? 'USD' : t.includes('€') ? 'EUR' : t.includes('£') ? 'GBP' : 'USD';

async function fetchRemotive(prefs) {
  try {
    const q = [...(prefs.roles||[]),...(prefs.mustHaveSkills||[])].slice(0,2).join(' ');
    const { data } = await axios.get(`https://remotive.com/api/remote-jobs?category=software-dev&limit=60${q?`&search=${encodeURIComponent(q)}`:''}`, { timeout: 12000 });
    return (data.jobs||[]).map(j => ({ id:`remotive-${j.id}`, source:'Remotive', title:j.title, company:j.company_name, location:j.candidate_required_location||'Remote', remote:true, salaryText:j.salary||'', salaryMin:parseSalMin(j.salary), salaryMax:parseSalMax(j.salary), salaryCurrency:detCur(j.salary), url:j.url, description:(j.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,3000), tags:j.tags||[], postedAt:j.publication_date }));
  } catch (e) { console.warn('Remotive:',e.message); return []; }
}
async function fetchArbeitnow() {
  try {
    const { data } = await axios.get('https://www.arbeitnow.com/api/job-board-api', { timeout: 12000 });
    return (data.data||[]).map(j => ({ id:`arbeitnow-${j.slug}`, source:'Arbeitnow', title:j.title, company:j.company_name, location:j.location||'Europe', remote:!!j.remote, salaryText:'', salaryMin:null, salaryMax:null, salaryCurrency:'EUR', url:j.url, description:(j.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,3000), tags:j.tags||[], postedAt:j.created_at }));
  } catch (e) { console.warn('Arbeitnow:',e.message); return []; }
}
async function fetchTheMuse() {
  try {
    const key = process.env.MUSE_API_KEY ? `&api_key=${process.env.MUSE_API_KEY}` : '';
    const { data } = await axios.get(`https://www.themuse.com/api/public/jobs?level=Senior+Level&category=Engineering&page=0${key}`, { timeout: 12000 });
    return (data.results||[]).map(j => ({ id:`muse-${j.id}`, source:'The Muse', title:j.name, company:j.company?.name||'', location:j.locations?.map(l=>l.name).join(', ')||'', remote:j.locations?.some(l=>/remote/i.test(l.name))||false, salaryText:'', salaryMin:null, salaryMax:null, salaryCurrency:'USD', url:j.refs?.landing_page||'', description:(j.contents||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,3000), tags:j.categories?.map(c=>c.name)||[], postedAt:j.publication_date }));
  } catch (e) { console.warn('The Muse:',e.message); return []; }
}
function timeAgo(d) {
  if (!d) return '';
  const ms = Date.now() - new Date(d);
  const h  = Math.floor(ms / 3.6e6);
  if (h < 1) return 'just now'; if (h < 24) return `${h}h ago`;
  const days = Math.floor(h/24); if (days < 7) return `${days}d ago`;
  return `${Math.floor(days/7)}w ago`;
}

// ─── Match Scoring ────────────────────────────────────────────
function getUserPrefs(userId) {
  const p = db.prepare('SELECT * FROM preferences WHERE user_id=?').get(userId);
  if (!p) return null;
  const j = k => JSON.parse(p[k]||'[]');
  return { roles:j('roles'), seniority:j('seniority'), workType:j('work_type'), minSalary:p.min_salary, salaryCurrency:p.salary_currency, mustHaveSkills:j('must_have_skills'), niceToHaveSkills:j('nice_to_have_skills'), excludeIndustries:j('exclude_industries'), companySizes:j('company_sizes'), cities:j('cities'), remotePolicy:j('remote_policy'), relocation:p.relocation, visaSponsorship:!!p.visa_sponsorship, digestEmail:p.digest_email, digestTime:p.digest_time, digestTimezone:p.digest_timezone, digestDays:j('digest_days'), digestMaxJobs:p.digest_max_jobs, digestEnabled:!!p.digest_enabled };
}
function scoreJob(job, prefs) {
  const txt = `${job.title} ${(job.description||'').slice(0,2000)} ${(job.tags||[]).join(' ')}`.toLowerCase();
  if (prefs.excludeIndustries?.some(e => txt.includes(e.toLowerCase()))) return 0;
  let s = 0;
  if (prefs.roles?.length) { s += prefs.roles.some(r => txt.includes(r.toLowerCase())) ? 35 : prefs.seniority?.some(x => job.title.toLowerCase().includes(x.toLowerCase())) ? 15 : 5; } else { s += 20; }
  if (prefs.mustHaveSkills?.length) { const hit = prefs.mustHaveSkills.filter(x => txt.includes(x.toLowerCase())).length; s += Math.round(hit/prefs.mustHaveSkills.length*35); } else { s += 20; }
  if (prefs.niceToHaveSkills?.length) { const hit = prefs.niceToHaveSkills.filter(x => txt.includes(x.toLowerCase())).length; s += Math.min(Math.round(hit/prefs.niceToHaveSkills.length*10),10); } else { s += 5; }
  const wantsRemote = prefs.remotePolicy?.some(p => /remote/i.test(p));
  if (job.remote && wantsRemote) s += 15; else if (job.remote) s += 5; else if (prefs.cities?.some(c => (job.location||'').toLowerCase().includes(c.toLowerCase()))) s += 15; else s += 5;
  if (job.salaryMin && prefs.minSalary > 0) { s += job.salaryMin >= prefs.minSalary*0.9 ? 5 : 0; } else { s += 3; }
  return Math.min(Math.max(s, 1), 100);
}

// ─── Job Cache ────────────────────────────────────────────────
let cacheTs = 0;
async function getJobs(prefs, force = false) {
  if (!force && Date.now() - cacheTs < 3600000) {
    const rows = db.prepare('SELECT * FROM jobs_cache ORDER BY fetched_at DESC LIMIT 300').all();
    if (rows.length) return rows.map(r => ({ ...r, tags: JSON.parse(r.tags||'[]') }));
  }
  const [rem, arb, mus] = await Promise.all([fetchRemotive(prefs||{}), fetchArbeitnow(), fetchTheMuse()]);
  const all = [...rem, ...arb, ...mus];
  const seen = new Set();
  const deduped = all.filter(j => { const k=`${j.title.toLowerCase()}-${j.company.toLowerCase()}`; return seen.has(k)?false:(seen.add(k),true); });
  const upsert = db.prepare('INSERT OR REPLACE INTO jobs_cache (id,source,title,company,location,remote,salary_text,salary_min,salary_max,salary_currency,url,description,tags,posted_at,fetched_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)');
  db.transaction(jobs => jobs.forEach(j => upsert.run(j.id,j.source,j.title,j.company,j.location,j.remote?1:0,j.salaryText||'',j.salaryMin,j.salaryMax,j.salaryCurrency,j.url,j.description,JSON.stringify(j.tags),j.postedAt)))(deduped);
  cacheTs = Date.now();
  return deduped;
}

// ─── Email ────────────────────────────────────────────────────
async function sendDigest(to, jobs, userName) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) throw new Error('SMTP not configured — set SMTP_USER and SMTP_PASS in .env');
  const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
  const rows = jobs.slice(0,10).map((j,i) => `<div style="border:1px solid #e4e1d9;border-radius:10px;padding:14px;margin-bottom:10px;display:flex;gap:14px;align-items:center;font-family:Helvetica Neue,sans-serif"><div style="width:36px;height:36px;border-radius:8px;background:#fbfaf6;border:1px solid #e4e1d9;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;flex-shrink:0">${(j.company||'?')[0]}</div><div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600;color:#17171a">${j.title}${i===0?' <span style="background:#17171a;color:#fff;font-size:10px;padding:2px 6px;border-radius:4px;margin-left:6px">TOP MATCH</span>':''}</div><div style="font-size:12px;color:#4a4a52;margin-top:2px">${j.company} · ${j.location}</div></div><div style="text-align:right;flex-shrink:0"><div style="font-size:12px;font-weight:600;background:#eef0ff;color:#3b4ac8;padding:2px 8px;border-radius:999px;margin-bottom:4px">${j.matchScore}%</div><a href="${j.url}" style="font-size:12px;color:#17171a;text-decoration:underline">View →</a></div></div>`).join('');
  const html = `<div style="background:#f5f3ee;padding:20px;font-family:Helvetica Neue,sans-serif"><div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #e4e1d9;overflow:hidden"><div style="background:#17171a;padding:18px 24px"><span style="color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.02em">Brief</span></div><div style="padding:24px"><h2 style="margin:0 0 8px;font-size:22px;color:#17171a">${jobs.length} new matches this morning</h2><p style="color:#4a4a52;font-size:14px;line-height:1.5;margin:0 0 20px">Good morning${userName?`, ${userName}`:''}. Here are your top matches.</p>${rows}<div style="margin-top:20px;padding:14px;background:#fbfaf6;border-radius:10px;text-align:center"><a href="${appUrl}" style="font-size:14px;font-weight:600;color:#17171a;text-decoration:none">See all ${jobs.length} matches in Brief →</a></div><p style="font-size:11px;color:#8a8a92;text-align:center;margin-top:20px;line-height:1.6">You're receiving this because daily digest is enabled.<br><a href="${appUrl}" style="color:#8a8a92">Manage preferences</a></p></div></div></div>`;
  const t = nodemailer.createTransport({ host:process.env.SMTP_HOST||'smtp.gmail.com', port:parseInt(process.env.SMTP_PORT||'587'), secure:process.env.SMTP_SECURE==='true', auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS} });
  await t.sendMail({ from:`"Brief" <${process.env.SMTP_FROM||process.env.SMTP_USER}>`, to, subject:`${jobs.length} new job matches · Brief digest`, html });
}

// ─── Helpers ──────────────────────────────────────────────────
const savePrefs = (p, userId) => db.prepare(`UPDATE preferences SET roles=?,seniority=?,work_type=?,min_salary=?,salary_currency=?,must_have_skills=?,nice_to_have_skills=?,exclude_industries=?,company_sizes=?,cities=?,remote_policy=?,relocation=?,visa_sponsorship=?,digest_email=?,digest_time=?,digest_timezone=?,digest_days=?,digest_max_jobs=?,digest_enabled=? WHERE user_id=?`).run(
  JSON.stringify(p.roles||[]),JSON.stringify(p.seniority||[]),JSON.stringify(p.workType||[]),p.minSalary||0,p.salaryCurrency||'EUR',
  JSON.stringify(p.mustHaveSkills||[]),JSON.stringify(p.niceToHaveSkills||[]),JSON.stringify(p.excludeIndustries||[]),JSON.stringify(p.companySizes||[]),
  JSON.stringify(p.cities||[]),JSON.stringify(p.remotePolicy||[]),p.relocation||'No',p.visaSponsorship?1:0,
  p.digestEmail||'',p.digestTime||'08:00',p.digestTimezone||'Europe/Berlin',JSON.stringify(p.digestDays||['Mon','Tue','Wed','Thu','Fri']),p.digestMaxJobs||10,p.digestEnabled!==false?1:0,userId
);

const upload = multer({ storage:multer.memoryStorage(), limits:{fileSize:10*1024*1024}, fileFilter:(_,f,cb)=>cb(null,/\.(pdf|docx?|txt)$/i.test(f.originalname)||['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'].includes(f.mimetype)) });

// ─── Middleware ───────────────────────────────────────────────
app.use(express.json());
app.use(express.static(__dirname));

// ─── Auth Routes (public) ─────────────────────────────────────
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email))
    return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const { lastInsertRowid: uid } = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run(name||'', email, hash);
  db.prepare('INSERT INTO preferences (user_id) VALUES (?)').run(uid);
  res.json({ token: jwt.sign({ userId: uid }, JWT_SECRET, { expiresIn: '30d' }), name: name||'', email, onboardingComplete: false });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' }), name: user.name, email: user.email, onboardingComplete: !!user.onboarding_complete });
});

// ─── Protected Routes ─────────────────────────────────────────
app.get('/api/status', auth, (req, res) => {
  const u = db.prepare('SELECT onboarding_complete FROM users WHERE id=?').get(req.userId);
  res.json({ ok: true, onboardingComplete: !!u?.onboarding_complete });
});

app.get('/api/user', auth, (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.userId);
  const p = db.prepare('SELECT * FROM preferences WHERE user_id=?').get(req.userId);
  if (!u || !p) return res.status(404).json({ error: 'User not found' });
  const j = k => JSON.parse(p[k]||'[]');
  res.json({
    user: { name:u.name, email:u.email, headline:u.headline, experienceYears:u.experience_years, cvFilename:u.cv_filename, cvSkills:JSON.parse(u.cv_skills||'[]'), cvTitles:JSON.parse(u.cv_titles||'[]'), onboardingComplete:!!u.onboarding_complete },
    preferences: { roles:j('roles'), seniority:j('seniority'), workType:j('work_type'), minSalary:p.min_salary, salaryCurrency:p.salary_currency, mustHaveSkills:j('must_have_skills'), niceToHaveSkills:j('nice_to_have_skills'), excludeIndustries:j('exclude_industries'), companySizes:j('company_sizes'), cities:j('cities'), remotePolicy:j('remote_policy'), relocation:p.relocation, visaSponsorship:!!p.visa_sponsorship, digestEmail:p.digest_email, digestTime:p.digest_time, digestTimezone:p.digest_timezone, digestDays:j('digest_days'), digestMaxJobs:p.digest_max_jobs, digestEnabled:!!p.digest_enabled },
  });
});

app.post('/api/onboarding/upload', auth, upload.single('cv'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  try {
    const text   = await parseFileBuffer(req.file.buffer, req.file.mimetype);
    const skills = extractSkills(text);
    const titles = extractTitles(text);
    const name   = extractName(text);
    const years  = extractYears(text);
    db.prepare('UPDATE users SET cv_filename=?,cv_text=?,cv_skills=?,cv_titles=?,name=CASE WHEN ?!=\'\' AND name=\'\' THEN ? ELSE name END,experience_years=? WHERE id=?')
      .run(req.file.originalname, text.slice(0,50000), JSON.stringify(skills), JSON.stringify(titles), name, name, years, req.userId);
    res.json({ name, skills, titles, experienceYears: years, filename: req.file.originalname });
  } catch (e) { res.status(500).json({ error: 'CV parse failed: ' + e.message }); }
});

app.post('/api/onboarding/complete', auth, (req, res) => {
  const { user: u, preferences: p } = req.body;
  db.prepare('UPDATE users SET name=?,email=?,headline=?,experience_years=?,onboarding_complete=1 WHERE id=?').run(u.name||'',u.email||'',u.headline||'',u.experienceYears||0,req.userId);
  savePrefs(p, req.userId);
  res.json({ ok: true });
});

app.get('/api/jobs', auth, async (req, res) => {
  try {
    const prefs = getUserPrefs(req.userId);
    const all   = await getJobs(prefs, req.query.force === '1');
    const statuses = Object.fromEntries(db.prepare('SELECT * FROM user_jobs WHERE user_id=?').all(req.userId).map(r => [r.job_id, r]));
    const scored = all
      .filter(j => statuses[j.id]?.status !== 'archived')
      .map(j => {
        const c  = statuses[j.id];
        const ms = c?.match_score || (prefs ? scoreJob(j, prefs) : 50);
        return { id:j.id, source:j.source, title:j.title, company:j.company, location:j.location, remote:!!j.remote, salaryText:j.salary_text||j.salaryText||'', salaryMin:j.salary_min||j.salaryMin, salaryMax:j.salary_max||j.salaryMax, salaryCurrency:j.salary_currency||j.salaryCurrency||'USD', url:j.url, tags:typeof j.tags==='string'?JSON.parse(j.tags||'[]'):j.tags||[], postedAt:j.posted_at||j.postedAt, postedAgo:timeAgo(j.posted_at||j.postedAt), matchScore:ms, status:c?.status||'new' };
      }).sort((a, b) => b.matchScore - a.matchScore);
    const ups = db.prepare('INSERT OR REPLACE INTO user_jobs (user_id,job_id,status,match_score) VALUES (?,?,COALESCE((SELECT status FROM user_jobs WHERE user_id=? AND job_id=?),"new"),?)');
    db.transaction(jobs => jobs.forEach(j => ups.run(req.userId,j.id,req.userId,j.id,j.matchScore)))(scored);
    const filter = req.query.filter;
    res.json({ jobs: filter && filter !== 'all' ? scored.filter(j => j.status === filter) : scored, total: scored.length });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

app.get('/api/jobs/:id', auth, (req, res) => {
  const row = db.prepare('SELECT * FROM jobs_cache WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const prefs = getUserPrefs(req.userId);
  const ujob  = db.prepare('SELECT * FROM user_jobs WHERE user_id=? AND job_id=?').get(req.userId, req.params.id);
  const txt   = `${row.title} ${(row.description||'').slice(0,3000)} ${row.tags}`.toLowerCase();
  const matchedMust = (prefs?.mustHaveSkills||[]).filter(s => txt.includes(s.toLowerCase()));
  const matchedNice = (prefs?.niceToHaveSkills||[]).filter(s => txt.includes(s.toLowerCase()));
  const missingMust = (prefs?.mustHaveSkills||[]).filter(s => !txt.includes(s.toLowerCase()));
  const missingNice = (prefs?.niceToHaveSkills||[]).filter(s => !txt.includes(s.toLowerCase())).slice(0,2);
  res.json({ ...row, tags:JSON.parse(row.tags||'[]'), matchScore:ujob?.match_score||(prefs?scoreJob(row,prefs):50), status:ujob?.status||'new',
    matchReasons: [matchedMust.length?`${matchedMust.length}/${prefs.mustHaveSkills.length} must-have skills: ${matchedMust.slice(0,3).join(', ')}`:null, row.remote&&prefs?.remotePolicy?.some(p=>/remote/i.test(p))?'Remote policy matches':null, prefs?.roles?.some(r=>row.title.toLowerCase().includes(r.toLowerCase().split(' ')[0]))?`Title matches "${prefs.roles[0]}"`:null, matchedNice.length?`Nice-to-have: ${matchedNice.slice(0,2).join(', ')}`:null].filter(Boolean),
    gaps:[...missingMust.slice(0,2).map(s=>`"${s}" required but not on your CV`), ...missingNice.slice(0,1).map(s=>`"${s}" mentioned as a plus`)],
  });
});

app.post('/api/jobs/:id/status', auth, (req, res) => {
  const { status } = req.body;
  if (!['new','saved','applied','archived'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  db.prepare('INSERT OR REPLACE INTO user_jobs (user_id,job_id,status,match_score) VALUES (?,?,?,COALESCE((SELECT match_score FROM user_jobs WHERE user_id=? AND job_id=?),0))').run(req.userId,req.params.id,status,req.userId,req.params.id);
  res.json({ ok: true });
});

app.get('/api/settings', auth, (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.userId);
  const p = db.prepare('SELECT * FROM preferences WHERE user_id=?').get(req.userId);
  if (!u || !p) return res.status(404).json({ error: 'Not found' });
  const j = k => JSON.parse(p[k]||'[]');
  res.json({ user:{name:u.name,email:u.email,headline:u.headline,cvFilename:u.cv_filename,cvSkills:JSON.parse(u.cv_skills||'[]'),cvTitles:JSON.parse(u.cv_titles||'[]'),experienceYears:u.experience_years}, preferences:{roles:j('roles'),seniority:j('seniority'),workType:j('work_type'),minSalary:p.min_salary,salaryCurrency:p.salary_currency,mustHaveSkills:j('must_have_skills'),niceToHaveSkills:j('nice_to_have_skills'),excludeIndustries:j('exclude_industries'),companySizes:j('company_sizes'),cities:j('cities'),remotePolicy:j('remote_policy'),relocation:p.relocation,visaSponsorship:!!p.visa_sponsorship,digestEmail:p.digest_email,digestTime:p.digest_time,digestTimezone:p.digest_timezone,digestDays:j('digest_days'),digestMaxJobs:p.digest_max_jobs,digestEnabled:!!p.digest_enabled} });
});

app.post('/api/settings', auth, (req, res) => {
  const { user: u, preferences: p } = req.body;
  if (u) db.prepare('UPDATE users SET name=?,email=?,headline=? WHERE id=?').run(u.name||'',u.email||'',u.headline||'',req.userId);
  if (p) { savePrefs(p, req.userId); cacheTs = 0; }
  res.json({ ok: true });
});

app.post('/api/digest/send-test', auth, async (req, res) => {
  try {
    const prefs = getUserPrefs(req.userId);
    const to    = req.body.email || prefs?.digestEmail;
    if (!to) return res.status(400).json({ error: 'No email configured' });
    const user = db.prepare('SELECT name FROM users WHERE id=?').get(req.userId);
    const all  = await getJobs(prefs);
    const jobs = all.map(j => ({ ...j, matchScore: prefs ? scoreJob(j,prefs) : 50 })).sort((a,b)=>b.matchScore-a.matchScore).slice(0, prefs?.digestMaxJobs||10);
    await sendDigest(to, jobs, user?.name);
    res.json({ ok: true, sentTo: to });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── Morning cron ─────────────────────────────────────────────
cron.schedule('0 * * * *', async () => {
  const users = db.prepare('SELECT id, name FROM users').all();
  for (const user of users) {
    const prefs = getUserPrefs(user.id);
    if (!prefs?.digestEnabled || !prefs.digestEmail) continue;
    const [h] = (prefs.digestTime||'08:00').split(':').map(Number);
    if (new Date().getHours() !== h) continue;
    const day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()];
    if (!prefs.digestDays.includes(day)) continue;
    try {
      const all  = await getJobs(prefs, true);
      const jobs = all.map(j => ({ ...j, matchScore:scoreJob(j,prefs) })).sort((a,b)=>b.matchScore-a.matchScore).slice(0,prefs.digestMaxJobs);
      await sendDigest(prefs.digestEmail, jobs, user.name);
      console.log(`[cron] Digest sent to ${prefs.digestEmail}`);
    } catch (e) { console.error(`[cron] Failed for user ${user.id}:`, e.message); }
  }
});

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\nBrief running → http://localhost:${PORT}\n`);
  if (!process.env.SMTP_USER) console.log('⚠  Configure SMTP in .env to enable email digests.');
  if (JWT_SECRET.includes('CHANGE')) console.log('⚠  Set JWT_SECRET in .env before deploying to production.');
});
