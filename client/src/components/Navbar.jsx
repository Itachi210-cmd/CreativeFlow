import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';

const ROLE_LABELS = {
  ADMIN: 'Admin',
  SME: 'SME',
  DES: 'Designer',
};

const ROLE_NAV_LINKS = {
  ADMIN: [{ to: '/admin', label: 'Dashboard' }],
  SME: [{ to: '/sme', label: 'My Tasks' }],
  DES: [{ to: '/designer', label: 'My Tasks' }],
};

export default function Navbar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  }

  const navLinks = ROLE_NAV_LINKS[user?.role] || [];
  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" role="presentation" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <NavLink
              to={getRoleHomePath(user?.role)}
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 600,
                fontSize: 'var(--text-lg)',
                color: 'var(--color-neutral-900)',
                textDecoration: 'none',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-primary)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                }}
              >
                CF
              </span>
              CreativeFlow
            </NavLink>

            <button
              type="button"
              className="btn btn-secondary btn-sm sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              ✕
            </button>
          </div>

          <div style={{ marginTop: '12px' }}>
            <span className="badge badge-primary">{roleLabel}</span>
          </div>

          <nav aria-label="Primary navigation" className="sidebar-nav">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{user?.name}</div>
            <div
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-neutral-600)',
                wordBreak: 'break-all',
              }}
            >
              {user?.email}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
