// Shared brand bits — the wordmark and the app chrome used in dashboard/settings.

const Logo = ({ size = 18 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: size, fontWeight: 600, letterSpacing: '-0.02em' }}>
    <span style={{
      width: size, height: size, borderRadius: 4,
      background: 'var(--ink)',
      display: 'inline-block', position: 'relative'
    }}>
      <span style={{
        position: 'absolute', inset: 3, borderRadius: 2,
        background: '#fff', opacity: 0.9,
        clipPath: 'polygon(0 0, 60% 0, 60% 100%, 0 100%)'
      }} />
    </span>
    Brief
  </span>
);

// Left rail used across dashboard / detail / settings.
const SideRail = ({ active = 'jobs' }) => {
  const items = [
    { id: 'jobs', label: 'Jobs feed', count: 24 },
    { id: 'saved', label: 'Saved', count: 6 },
    { id: 'applied', label: 'Applied', count: 3 },
    { id: 'archived', label: 'Archived', count: null },
  ];
  return (
    <aside style={{
      width: 220, borderRight: '1px solid var(--line)', padding: '20px 14px',
      display: 'flex', flexDirection: 'column', gap: 18, background: '#fbfaf6'
    }}>
      <div style={{ padding: '0 6px' }}><Logo /></div>

      <div>
        <div className="label" style={{ padding: '0 8px 6px' }}>Inbox</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {items.map(it => (
            <a key={it.id} href="#" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 10px', borderRadius: 6, textDecoration: 'none',
              fontSize: 14, fontWeight: 500,
              background: active === it.id ? 'var(--ink)' : 'transparent',
              color: active === it.id ? '#fff' : 'var(--ink)',
            }}>
              <span>{it.label}</span>
              {it.count != null && <span style={{ fontSize: 12, opacity: 0.7 }}>{it.count}</span>}
            </a>
          ))}
        </nav>
      </div>

      <div>
        <div className="label" style={{ padding: '0 8px 6px' }}>Sources</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {['LinkedIn', 'Greenhouse', 'Lever', 'Workable', 'Indeed'].map(s => (
            <a key={s} href="#" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 10px', borderRadius: 6, textDecoration: 'none',
              fontSize: 14, color: 'var(--ink-2)',
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#cfcabd' }} />
                {s}
              </span>
              <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>·</span>
            </a>
          ))}
        </nav>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <div style={{
          padding: 12, borderRadius: 10, background: '#fff', border: '1px solid var(--line)',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: '#e6e3d8', flex: '0 0 auto' }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Alex Tan</div>
            <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>Senior · Remote (EU)</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

// Generic page top bar
const TopBar = ({ title, subtitle, right }) => (
  <div style={{
    height: 64, borderBottom: '1px solid var(--line)', padding: '0 28px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: '#fff', flex: '0 0 auto'
  }}>
    <div>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>{subtitle}</div>}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{right}</div>
  </div>
);

Object.assign(window, { Logo, SideRail, TopBar });
