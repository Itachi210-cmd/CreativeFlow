import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';
import { BrandMark, Icon } from './Icon.jsx';

const ROLE_LABELS = {
  ADMIN: 'Admin',
  SME: 'SME',
  DES: 'Designer',
};

const ROLE_NAV_LINKS = {
  ADMIN: [{ to: '/admin', label: 'Dashboard', icon: 'layout' }],
  SME: [{ to: '/sme', label: 'My tasks', icon: 'tasks' }],
  DES: [{ to: '/designer', label: 'My tasks', icon: 'tasks' }],
};

export default function Navbar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast('Signed out', 'info');
    navigate('/login', { replace: true });
  }

  const navLinks = ROLE_NAV_LINKS[user?.role] || [];
  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" role="presentation" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar">
        <div>
          <div className="sidebar-header">
            <NavLink
              to={getRoleHomePath(user?.role)}
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 600,
                fontSize: '16px',
                letterSpacing: '-0.01em',
                color: 'var(--color-text-primary)',
                textDecoration: 'none',
              }}
            >
              <BrandMark size={28} />
              <span>CreativeFlow</span>
            </NavLink>

            <button
              type="button"
              className="btn btn-secondary btn-icon sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <Icon name="close" size={16} />
            </button>
          </div>

          <div className="sidebar-section-label">Workspace · {roleLabel}</div>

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
                <Icon name={link.icon} size={16} />
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div style={{ display: 'grid', gap: '2px', padding: '0 4px' }}>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{user?.name}</div>
            <div
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-muted)',
                wordBreak: 'break-all',
              }}
            >
              {user?.email}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={handleLogout}
          >
            <Icon name="logout" size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
