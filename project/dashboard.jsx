// Dashboard (jobs feed) + Job detail. Both artboards are 1320×860.

const SAMPLE_JOBS = [
  { co: 'Linear', role: 'Senior Product Engineer', loc: 'Remote (EU)', salary: '€110–140k', via: 'Greenhouse', match: 94, posted: '2h ago', tags: ['TypeScript','React','Remote'], saved: false, isNew: true },
  { co: 'Pitch', role: 'Staff Frontend Engineer', loc: 'Berlin, DE · Hybrid', salary: '€120–150k', via: 'Lever', match: 91, posted: '4h ago', tags: ['React','Design systems'], saved: true, isNew: true },
  { co: 'Cal.com', role: 'Full-stack Engineer', loc: 'Remote (Global)', salary: '$130–160k', via: 'Workable', match: 88, posted: '6h ago', tags: ['Node','tRPC','OSS'], saved: false, isNew: true },
  { co: 'Raycast', role: 'Senior Engineer, Extensions', loc: 'Remote (EU)', salary: '€105–135k', via: 'Greenhouse', match: 86, posted: '11h ago', tags: ['TypeScript','Swift'], saved: false, isNew: false },
  { co: 'Vercel', role: 'Senior Software Engineer', loc: 'Amsterdam, NL', salary: '€115–145k', via: 'LinkedIn', match: 84, posted: '1d ago', tags: ['Next.js','Edge'], saved: false, isNew: false },
  { co: 'Supabase', role: 'Senior Engineer, Studio', loc: 'Remote (Global)', salary: '$120–150k', via: 'Greenhouse', match: 82, posted: '1d ago', tags: ['React','Postgres'], saved: true, isNew: false },
  { co: 'Stytch', role: 'Senior Product Engineer', loc: 'Remote (EU)', salary: '€100–130k', via: 'Lever', match: 79, posted: '2d ago', tags: ['React','Auth'], saved: false, isNew: false },
];

const MatchRing = ({ pct }) => {
  const r = 14, c = 2 * Math.PI * r;
  const off = c - (pct / 100) * c;
  return (
    <div style={{ position: 'relative', width: 36, height: 36, flex: '0 0 auto' }}>
      <svg width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} fill="none" stroke="var(--line)" strokeWidth="3" />
        <circle cx="18" cy="18" r={r} fill="none" stroke="var(--ink)" strokeWidth="3"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          transform="rotate(-90 18 18)" />
      </svg>
      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600 }}>{pct}</span>
    </div>
  );
};

const CompanyMark = ({ co }) => (
  <div style={{
    width: 36, height: 36, borderRadius: 8, background: '#fbfaf6',
    border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 14, color: 'var(--ink)', flex: '0 0 auto'
  }}>{co.slice(0, 1)}</div>
);

const JobRow = ({ job, selected }) => (
  <div style={{
    padding: '14px 18px',
    display: 'grid',
    gridTemplateColumns: 'auto 1fr auto auto',
    gap: 14, alignItems: 'center',
    background: selected ? '#fbfaf6' : '#fff',
    borderLeft: selected ? '2px solid var(--ink)' : '2px solid transparent',
    cursor: 'pointer',
  }}>
    <CompanyMark co={job.co} />
    <div style={{ minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{job.role}</span>
        {job.isNew && <span className="badge-new">NEW</span>}
      </div>
      <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 2 }}>
        {job.co} · {job.loc} · {job.salary}
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        {job.tags.map(t => <span key={t} className="chip" style={{ height: 22, fontSize: 11 }}>{t}</span>)}
        <span className="chip" style={{ height: 22, fontSize: 11, background: 'transparent', borderStyle: 'dashed' }}>via {job.via}</span>
      </div>
    </div>
    <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--ink-3)' }}>{job.posted}</div>
    <MatchRing pct={job.match} />
  </div>
);

const Dashboard = () => (
  <div className="ab" style={{ display: 'flex' }}>
    <SideRail active="jobs" />
    <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <TopBar
        title="Jobs feed"
        subtitle="24 new matches today · last scan 4 min ago"
        right={
          <>
            <div style={{
              height: 36, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 8,
              display: 'flex', alignItems: 'center', gap: 8, background: '#fff',
              minWidth: 280, color: 'var(--ink-3)', fontSize: 13
            }}>
              <span>⌕</span>
              <span>Search role, company, skill…</span>
              <span className="mono" style={{ marginLeft: 'auto', fontSize: 11, background: '#fbfaf6', padding: '2px 6px', borderRadius: 4 }}>⌘ K</span>
            </div>
            <button className="btn">Run scan now</button>
            <button className="btn primary">Settings</button>
          </>
        }
      />

      {/* Filter bar */}
      <div style={{
        padding: '12px 28px', borderBottom: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', gap: 8, background: '#fbfaf6'
      }}>
        <span className="chip active">All · 24</span>
        <span className="chip">Remote · 12</span>
        <span className="chip">Berlin · 6</span>
        <span className="chip">Senior · 18</span>
        <span className="chip">Match ≥ 80% · 16</span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <span className="chip">Sort: Match ↓</span>
          <span className="chip">Posted: 24h</span>
        </span>
      </div>

      {/* Banner */}
      <div style={{
        margin: '14px 28px 0', padding: '12px 16px', borderRadius: 10,
        background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', gap: 12
      }}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--accent)' }} />
        <span style={{ fontSize: 13, color: 'var(--ink)' }}>
          Tomorrow's digest is queued · <span style={{ color: 'var(--ink-2)' }}>~22 new matches · sending 08:00 Europe/Berlin</span>
        </span>
        <button className="btn ghost" style={{ marginLeft: 'auto', height: 30, fontSize: 12 }}>Preview email →</button>
      </div>

      {/* List */}
      <div style={{ flex: 1, padding: 14, overflow: 'hidden' }}>
        <div className="card" style={{ overflow: 'hidden', height: '100%' }}>
          <div style={{
            padding: '10px 18px', borderBottom: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: '#fbfaf6'
          }}>
            <span className="label">Today · 7 results shown</span>
            <span className="label">Match</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {SAMPLE_JOBS.map((j, i) => (
              <React.Fragment key={j.co}>
                <JobRow job={j} selected={i === 0} />
                {i < SAMPLE_JOBS.length - 1 && <hr className="hr" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </main>
  </div>
);

const JobDetail = () => {
  const j = SAMPLE_JOBS[0];
  return (
    <div className="ab" style={{ display: 'flex' }}>
      <SideRail active="jobs" />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar
          title="← Back to Jobs feed"
          right={
            <>
              <button className="btn">Save</button>
              <button className="btn">Archive</button>
              <button className="btn primary">Apply on Greenhouse ↗</button>
            </>
          }
        />

        <div style={{ flex: 1, overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 0 }}>
          {/* Main panel */}
          <div style={{ padding: '28px 36px', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <CompanyMark co={j.co} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>{j.co}</div>
                <h1 style={{ fontSize: 24, margin: '2px 0 0', fontWeight: 600, letterSpacing: '-0.02em' }}>{j.role}</h1>
                <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="chip">{j.loc}</span>
                  <span className="chip">{j.salary}</span>
                  <span className="chip">Full-time</span>
                  <span className="chip">Posted {j.posted} via {j.via}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <MatchRing pct={j.match} />
                <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>match</div>
              </div>
            </div>

            <div className="card" style={{ padding: 16, display: 'flex', gap: 24 }}>
              <div style={{ flex: 1 }}>
                <div className="label" style={{ marginBottom: 6 }}>Why this matched</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: 'var(--ink)' }}>
                  <li>3 of 3 must-haves: <b>TypeScript</b>, <b>React</b>, Remote (EU)</li>
                  <li>Title aligns with "Senior Product Engineer"</li>
                  <li>Salary above your €85k floor</li>
                </ul>
              </div>
              <hr style={{ width: 1, height: 'auto', background: 'var(--line)', border: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="label" style={{ marginBottom: 6 }}>Gaps</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                  <li>Mentions <b>Rust</b> as a plus — not on your CV</li>
                  <li>Requires 5+ yrs (you: 6 — ok)</li>
                </ul>
              </div>
            </div>

            <div>
              <div className="label" style={{ marginBottom: 8 }}>Description</div>
              <div style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink)' }}>
                <p style={{ marginTop: 0 }}>We're hiring a Senior Product Engineer to ship across the stack on our core graph and issue-tracking surfaces. You'll partner directly with designers and a small pod, owning features end-to-end from spec to ship.</p>
                <p><b>You will:</b></p>
                <ul style={{ paddingLeft: 18, margin: '4px 0' }}>
                  <li>Ship visible product surface area weekly — UI, API, and infra as needed.</li>
                  <li>Co-design with one designer; we don't hand off mocks.</li>
                  <li>Maintain a high bar for craft, performance, and accessibility.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right rail */}
          <aside style={{ borderLeft: '1px solid var(--line)', background: '#fbfaf6', padding: 20, display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
            <div>
              <div className="label" style={{ marginBottom: 8 }}>About {j.co}</div>
              <div className="imgph" style={{ height: 90 }}>company cover</div>
              <p style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.55, marginTop: 10 }}>
                A small, fully-remote team building project planning for software teams. ~120 employees.
              </p>
            </div>
            <hr className="hr" />
            <div>
              <div className="label" style={{ marginBottom: 8 }}>Similar in your digest</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {SAMPLE_JOBS.slice(1, 4).map(s => (
                  <div key={s.co} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <CompanyMark co={s.co} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.role}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{s.co} · {s.match}% match</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

Object.assign(window, { Dashboard, JobDetail });
