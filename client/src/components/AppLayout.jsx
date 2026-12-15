import { useState } from 'react';
import Navbar from './Navbar.jsx';
import { BrandMark, Icon } from './Icon.jsx';

export default function AppLayout({ title, subtitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Navbar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-content-wrap">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label="Toggle navigation menu"
            >
              <Icon name="menu" size={16} />
              <span>Menu</span>
            </button>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <BrandMark size={24} />
              <span style={{ fontWeight: 600, fontSize: '15px' }}>CreativeFlow</span>
            </div>
          </div>
        </header>

        <main className="app-main">
          {(title || subtitle) && (
            <header className="page-header">
              {title && <h1 className="page-title">{title}</h1>}
              {subtitle && <p className="page-subtitle">{subtitle}</p>}
            </header>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
