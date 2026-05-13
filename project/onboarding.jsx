// Onboarding — 3 steps. Each artboard is 880×640.

const OnbShell = ({ step, title, lede, children, primaryLabel = 'Continue', secondaryLabel = 'Back' }) => (
  <div className="ab" style={{ display: 'flex', flexDirection: 'column' }}>
    {/* slim chrome */}
    <div style={{
      height: 56, padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      borderBottom: '1px solid var(--line)'
    }}>
      <Logo />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {[1, 2, 3].map(n => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 22, height: 22, borderRadius: 11,
              background: n <= step ? 'var(--ink)' : '#fff',
              border: '1px solid', borderColor: n <= step ? 'var(--ink)' : 'var(--line)',
              color: n <= step ? '#fff' : 'var(--ink-3)',
              fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>{n}</div>
            <span style={{ fontSize: 12, color: n === step ? 'var(--ink)' : 'var(--ink-3)', fontWeight: n === step ? 600 : 400 }}>
              {['CV', 'Preferences', 'Location'][n - 1]}
            </span>
            {n < 3 && <span style={{ width: 16, height: 1, background: 'var(--line)' }} />}
          </div>
        ))}
      </div>
      <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>Step {step} of 3</span>
    </div>

    {/* body */}
    <div style={{ flex: 1, padding: '40px 80px 24px', display: 'flex', flexDirection: 'column', gap: 28, overflow: 'hidden' }}>
      <div>
        <div className="label" style={{ marginBottom: 8 }}>Onboarding</div>
        <h1 style={{ fontSize: 30, margin: 0, fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</h1>
        <p style={{ fontSize: 15, color: 'var(--ink-2)', marginTop: 8, maxWidth: 560, lineHeight: 1.5 }}>{lede}</p>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </div>

    {/* footer */}
    <div style={{
      height: 72, padding: '0 80px', borderTop: '1px solid var(--line)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fbfaf6'
    }}>
      <button className="btn ghost" style={{ visibility: step > 1 ? 'visible' : 'hidden' }}>← {secondaryLabel}</button>
      <button className="btn primary">{primaryLabel} →</button>
    </div>
  </div>
);

// Step 1 — CV upload
const Onb1 = () => (
  <OnbShell
    step={1}
    title="Upload your CV"
    lede="We'll extract your skills and titles to seed your job search. PDF or DOCX. Nothing is shared — only used to match listings."
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, height: '100%' }}>
      {/* Dropzone */}
      <div style={{
        border: '1.5px dashed #c6c2b6', borderRadius: 12, background: '#fbfaf6',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24
      }}>
        <div style={{
          width: 44, height: 54, borderRadius: 4, background: '#fff', border: '1px solid var(--line)',
          position: 'relative'
        }}>
          <div style={{ position: 'absolute', top: 10, left: 8, right: 8, height: 3, background: 'var(--line-2)' }} />
          <div style={{ position: 'absolute', top: 18, left: 8, right: 16, height: 3, background: 'var(--line-2)' }} />
          <div style={{ position: 'absolute', top: 26, left: 8, right: 12, height: 3, background: 'var(--line-2)' }} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Drop your CV here</div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4 }}>or click to browse · PDF, DOCX up to 10 MB</div>
        </div>
        <button className="btn">Choose file</button>
        <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>or paste a LinkedIn profile URL instead</div>
      </div>

      {/* Parsed preview */}
      <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="label">Parsed preview</span>
          <span className="pill">auto-detected</span>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>Alex Tan</div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Senior Product Engineer · 6 yrs</div>
        </div>
        <hr className="hr" />
        <div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 6 }}>Recent titles</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['Senior Product Engineer', 'Full-stack Developer', 'Frontend Lead'].map(t => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 6 }}>Skills (top 8)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['TypeScript', 'React', 'Node', 'PostgreSQL', 'AWS', 'GraphQL', 'Python', 'Figma'].map(t => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
        <div style={{ marginTop: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>Edit any field on the next step.</div>
      </div>
    </div>
  </OnbShell>
);

// Step 2 — Preferences
const Onb2 = () => (
  <OnbShell
    step={2}
    title="What are you looking for?"
    lede="These shape every morning digest. You can tweak them anytime in Settings."
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="field">
          <label>Target role(s)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, border: '1px solid var(--line)', borderRadius: 8, minHeight: 40, background: '#fff' }}>
            <span className="chip active">Senior Product Engineer ×</span>
            <span className="chip active">Staff Engineer ×</span>
            <span className="chip active">Tech Lead ×</span>
            <span style={{ fontSize: 13, color: 'var(--ink-3)', alignSelf: 'center' }}>+ add</span>
          </div>
        </div>
        <div className="field">
          <label>Seniority</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {['Junior', 'Mid', 'Senior', 'Staff+', 'Lead'].map((s, i) => (
              <span key={s} className={'chip' + (i >= 2 && i <= 3 ? ' active' : '')}>{s}</span>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Work type</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {['Full-time', 'Contract', 'Part-time'].map((s, i) => (
              <span key={s} className={'chip' + (i === 0 ? ' active' : '')}>{s}</span>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Min. salary (EUR / yr)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 4, background: 'var(--line)', borderRadius: 2, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, width: '55%', top: 0, bottom: 0, background: 'var(--ink)', borderRadius: 2 }} />
              <div style={{ position: 'absolute', left: '55%', top: -6, width: 16, height: 16, borderRadius: 8, background: '#fff', border: '2px solid var(--ink)', transform: 'translateX(-50%)' }} />
            </div>
            <span className="mono" style={{ fontSize: 13, fontWeight: 600, minWidth: 80, textAlign: 'right' }}>€ 85,000</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="field">
          <label>Must-have skills</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, border: '1px solid var(--line)', borderRadius: 8, minHeight: 40, background: '#fff' }}>
            {['TypeScript', 'React'].map(t => <span key={t} className="chip active">{t} ×</span>)}
            <span style={{ fontSize: 13, color: 'var(--ink-3)', alignSelf: 'center' }}>+ add</span>
          </div>
        </div>
        <div className="field">
          <label>Nice-to-have</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, border: '1px solid var(--line)', borderRadius: 8, minHeight: 40, background: '#fff' }}>
            {['Node', 'GraphQL', 'AWS', 'Figma'].map(t => <span key={t} className="chip">{t} ×</span>)}
          </div>
        </div>
        <div className="field">
          <label>Exclude</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, border: '1px solid var(--line)', borderRadius: 8, minHeight: 40, background: '#fff' }}>
            {['Crypto', 'Defense', 'Gambling'].map(t => <span key={t} className="chip">{t} ×</span>)}
          </div>
        </div>
        <div className="field">
          <label>Company size</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['1–10', '11–50', '51–200', '201–1k', '1k+'].map((s, i) => (
              <span key={s} className={'chip' + (i >= 1 && i <= 3 ? ' active' : '')}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </OnbShell>
);

// Step 3 — Location + delivery
const Onb3 = () => (
  <OnbShell
    step={3}
    title="Where, and when should we email you?"
    lede="Mix locations and remote policies. We'll send one digest each morning at the time you choose."
    primaryLabel="Finish setup"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="field">
          <label>Locations</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, border: '1px solid var(--line)', borderRadius: 8, minHeight: 40, background: '#fff' }}>
            <span className="chip active">Berlin, DE ×</span>
            <span className="chip active">Amsterdam, NL ×</span>
            <span className="chip active">Lisbon, PT ×</span>
            <span style={{ fontSize: 13, color: 'var(--ink-3)', alignSelf: 'center' }}>+ add city or country</span>
          </div>
        </div>
        <div className="field">
          <label>Remote policy</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {['On-site', 'Hybrid', 'Remote (EU)', 'Remote (Global)'].map((s, i) => (
              <span key={s} className={'chip' + (i >= 1 ? ' active' : '')}>{s}</span>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Relocation</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {['Yes, paid', 'Yes, self', 'No'].map((s, i) => (
              <span key={s} className={'chip' + (i === 0 ? ' active' : '')}>{s}</span>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Visa sponsorship needed?</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="chip">Yes</span>
            <span className="chip active">No</span>
          </div>
        </div>
      </div>

      {/* Delivery + map */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="imgph" style={{ flex: 1, minHeight: 140 }}>map of selected regions</div>
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="label">Morning digest</div>
          <div className="field">
            <label>Email</label>
            <input defaultValue="alex.tan@gmail.com" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label>Send at</label>
              <select defaultValue="08:00"><option>07:00</option><option>08:00</option><option>09:00</option></select>
            </div>
            <div className="field">
              <label>Timezone</label>
              <select><option>Europe/Berlin</option></select>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink-2)' }}>
            <span className="dot" style={{ background: 'var(--good)' }} />
            Connected to Gmail · We'll send from <span className="mono">digest@brief.app</span>
          </div>
        </div>
      </div>
    </div>
  </OnbShell>
);

Object.assign(window, { Onb1, Onb2, Onb3 });
