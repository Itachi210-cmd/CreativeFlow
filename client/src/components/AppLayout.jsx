import { useState } from 'react';
import Navbar from './Navbar.jsx';

export default function AppLayout({ title, subtitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Navbar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-content-wrap">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-expanded={sidebarOpen}
            aria-label="Toggle navigation menu"
          >
            ☰ Menu
          </button>
          <span style={{ fontWeight: 600, fontSize: 'var(--text-base)' }}>CreativeFlow</span>
        </header>

        <main className="app-main">
          {(title || subtitle) && (
            <div style={{ marginBottom: '24px' }}>
              {title && (
                <h1 style={{ margin: 0, fontSize: 'var(--text-xl)', fontWeight: 600 }}>{title}</h1>
              )}
              {subtitle && (
                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-neutral-600)',
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
