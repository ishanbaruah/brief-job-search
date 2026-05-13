// Settings — sources, schedule, profile, CV. 1320×860.

const SourceRow = ({ name, status, last, count }) => (
  <div style={{
    display: 'grid', gridTemplateColumns: '32px 1fr auto auto auto',
    gap: 14, alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--line)'
  }}>
    <div style={{ width: 28, height: 28, borderRadius: 6, background: '#fbfaf6', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>{name.slice(0, 1)}</div>
    <div>
      <div style={{ fontSize: 14, fontWeight: 500 }}>{name}</div>
      <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Last sync {last} · {count} jobs this week</div>
    </div>
    <span className="chip" style={{ background: status === 'connected' ? 'transparent' : '#fff' }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: status === 'connected' ? 'var(--good)' : status === 'error' ? 'var(--warn)' : '#cfcabd' }} />
      {status === 'connected' ? 'Connected' : status === 'error' ? 'Auth expired' : 'Not connected'}
    </span>
    <button className="btn" style={{ height: 32, fontSize: 13 }}>{status === 'connected' ? 'Manage' : 'Connect'}</button>
    <span style={{ fontSize: 18, color: 'var(--ink-3)', cursor: 'pointer', padding: '0 4px' }}>⋯</span>
  </div>
);

const SettingsSection = ({ title, lede, children }) => (
  <section style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32, padding: '28px 0', borderBottom: '1px solid var(--line)' }}>
    <div>
      <h3 style={{ fontSize: 15, margin: 0, fontWeight: 600 }}>{title}</h3>
      <p style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5, margin: '6px 0 0' }}>{lede}</p>
    </div>
    <div>{children}</div>
  </section>
);

const Settings = () => (
  <div className="ab" style={{ display: 'flex' }}>
    <SideRail active="" />
    <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <TopBar title="Settings" subtitle="Sources, schedule, profile" right={<button className="btn primary">Save changes</button>} />

      {/* Sub-tabs */}
      <div style={{ padding: '0 28px', borderBottom: '1px solid var(--line)', display: 'flex', gap: 4, background: '#fff' }}>
        {['Sources', 'Digest', 'Profile & CV', 'Filters', 'Account'].map((t, i) => (
          <div key={t} style={{
            padding: '14px 14px 12px',
            fontSize: 13,
            fontWeight: i === 0 ? 600 : 500,
            color: i === 0 ? 'var(--ink)' : 'var(--ink-3)',
            borderBottom: i === 0 ? '2px solid var(--ink)' : '2px solid transparent',
            marginBottom: -1
          }}>{t}</div>
        ))}
      </div>

      <div style={{ flex: 1, padding: '0 28px', overflow: 'hidden' }}>

        <SettingsSection
          title="Job sources"
          lede="Connect APIs we query each morning. Brief de-duplicates listings across sources by company + role."
        >
          <div className="card" style={{ overflow: 'hidden' }}>
            <SourceRow name="LinkedIn" status="connected" last="6 min ago" count={84} />
            <SourceRow name="Greenhouse" status="connected" last="6 min ago" count={142} />
            <SourceRow name="Lever" status="connected" last="6 min ago" count={61} />
            <SourceRow name="Workable" status="error" last="2 days ago" count={0} />
            <SourceRow name="Indeed" status="off" last="—" count={0} />
            <SourceRow name="Ashby" status="off" last="—" count={0} />
            <div style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>Need a source we don't support? <a href="#" style={{ color: 'var(--ink)' }}>Request it →</a></span>
              <button className="btn">+ Add custom RSS / Greenhouse board</button>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Morning digest"
          lede="One email a day at the time you choose, with your top matches from the last 24 hours."
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div className="field">
              <label>Send to</label>
              <input defaultValue="alex.tan@gmail.com" />
            </div>
            <div className="field">
              <label>Send at</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <select defaultValue="08:00" style={{ flex: 1, height: 40, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 8, background: '#fff', font: 'inherit', fontSize: 14 }}>
                  <option>07:00</option><option>08:00</option><option>09:00</option>
                </select>
                <select style={{ flex: 1.4, height: 40, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 8, background: '#fff', font: 'inherit', fontSize: 14 }}>
                  <option>Europe/Berlin (CET)</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Days</label>
              <div style={{ display: 'flex', gap: 4 }}>
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => (
                  <span key={d} className={'chip' + (i < 5 ? ' active' : '')} style={{ width: 44, justifyContent: 'center' }}>{d}</span>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Max jobs per email</label>
              <select defaultValue="10" style={{ height: 40, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 8, background: '#fff', font: 'inherit', fontSize: 14 }}>
                <option>5</option><option>10</option><option>20</option><option>All matches above 80%</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 10, padding: 12, background: '#fbfaf6', borderRadius: 8 }}>
              <span className="dot" style={{ background: 'var(--good)' }} />
              <span style={{ fontSize: 13 }}>Next send: <b>Tomorrow, 08:00 CET</b> · ~22 matches queued</span>
              <button className="btn ghost" style={{ marginLeft: 'auto', height: 30 }}>Send a test now</button>
              <button className="btn ghost" style={{ height: 30 }}>Pause</button>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Profile & CV"
          lede="What we know about you. Edits here re-rank tomorrow's digest."
        >
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div className="card" style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>alex-tan-cv.pdf</span>
                <span className="pill">v3 · uploaded Mar 02</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Parsed 6 yrs experience · 24 skills · 4 prior roles</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button className="btn" style={{ height: 32 }}>Replace</button>
                <button className="btn" style={{ height: 32 }}>View parsed</button>
              </div>
            </div>
            <div className="card" style={{ padding: 16, flex: 1 }}>
              <div className="label" style={{ marginBottom: 8 }}>Headline</div>
              <input defaultValue="Senior Product Engineer · 6 yrs · TypeScript / React" style={{ width: '100%', height: 40, padding: '0 12px', border: '1px solid var(--line)', borderRadius: 8, font: 'inherit', fontSize: 14 }} />
            </div>
          </div>
        </SettingsSection>

      </div>
    </main>
  </div>
);

Object.assign(window, { Settings });
