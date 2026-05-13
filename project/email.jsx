// Morning email digest mock — 640×900. Generic mail client frame, not branded.

const EmailDigest = () => {
  const jobs = [
    { co: 'Linear', role: 'Senior Product Engineer', loc: 'Remote (EU) · €110–140k', match: 94, why: 'TypeScript + React + Remote' },
    { co: 'Pitch', role: 'Staff Frontend Engineer', loc: 'Berlin · €120–150k', match: 91, why: 'React, Design systems' },
    { co: 'Cal.com', role: 'Full-stack Engineer', loc: 'Remote (Global) · $130–160k', match: 88, why: 'Node, tRPC, OSS' },
    { co: 'Raycast', role: 'Senior Engineer, Extensions', loc: 'Remote (EU) · €105–135k', match: 86, why: 'TypeScript, Swift' },
    { co: 'Vercel', role: 'Senior Software Engineer', loc: 'Amsterdam · €115–145k', match: 84, why: 'Next.js, Edge' },
  ];

  return (
    <div className="ab" style={{ display: 'flex', flexDirection: 'column', background: '#f1efe9' }}>
      {/* Mail client chrome — generic */}
      <div style={{ height: 44, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderBottom: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: '#e3e0d6' }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: '#e3e0d6' }} />
          <span style={{ width: 10, height: 10, borderRadius: 5, background: '#e3e0d6' }} />
        </div>
        <div style={{ flex: 1, height: 26, marginLeft: 10, background: '#fbfaf6', borderRadius: 6, border: '1px solid var(--line)', display: 'flex', alignItems: 'center', padding: '0 10px', fontSize: 12, color: 'var(--ink-3)' }}>
          <span className="mono">mail.google.com</span>
          <span style={{ marginLeft: 'auto', fontSize: 10 }}>inbox · 1 new</span>
        </div>
      </div>

      {/* Email header */}
      <div style={{ padding: '20px 24px 14px', background: '#fff', borderBottom: '1px solid var(--line-2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>B</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em' }}>22 new matches this morning</div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 4 }}>
              <span style={{ fontWeight: 500, color: 'var(--ink-2)' }}>Brief</span> &lt;digest@brief.app&gt;
              <span style={{ margin: '0 8px' }}>·</span>
              to alex.tan@gmail.com
              <span style={{ margin: '0 8px' }}>·</span>
              Mon, Mar 04, 08:00
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, padding: '20px 24px', background: '#fff', overflow: 'hidden' }}>
        <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--ink-2)', margin: '0 0 18px' }}>
          Good morning, Alex. Overnight we scanned 5 sources and found <b style={{ color: 'var(--ink)' }}>22 jobs</b> that match your filters. Here are your top 5.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {jobs.map((j, i) => (
            <div key={j.co} style={{
              border: '1px solid var(--line)', borderRadius: 10, padding: 14,
              display: 'grid', gridTemplateColumns: '32px 1fr auto', gap: 12, alignItems: 'center',
              background: '#fff'
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, background: '#fbfaf6', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>{j.co.slice(0,1)}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {j.role}
                  {i === 0 && <span className="badge-new" style={{ marginLeft: 8 }}>TOP MATCH</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 2 }}>{j.co} · {j.loc}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 4 }}>↳ {j.why}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <span className="pill">{j.match}%</span>
                <a href="#" style={{ fontSize: 12, color: 'var(--ink)', textDecoration: 'underline', textUnderlineOffset: 2 }}>View →</a>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: '#fbfaf6', textAlign: 'center' }}>
          <a href="#" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none' }}>
            See all 22 matches in Brief →
          </a>
        </div>

        <div style={{ marginTop: 22, fontSize: 11, color: 'var(--ink-3)', textAlign: 'center', lineHeight: 1.6 }}>
          You're receiving this because daily digest is on.<br />
          <a href="#" style={{ color: 'var(--ink-3)' }}>Adjust schedule</a> · <a href="#" style={{ color: 'var(--ink-3)' }}>Pause for a week</a> · <a href="#" style={{ color: 'var(--ink-3)' }}>Unsubscribe</a>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { EmailDigest });
