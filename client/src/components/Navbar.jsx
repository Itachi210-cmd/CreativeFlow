import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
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

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const navLinks = ROLE_NAV_LINKS[user?.role] || [];
  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <header
      style={{
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-neutral-200)',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NavLink
            to={getRoleHomePath(user?.role)}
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

          <span className="badge badge-primary">{roleLabel}</span>

          <nav aria-label="Primary navigation" style={{ display: 'flex', gap: '12px' }}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                style={({ isActive }) => ({
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive ? 'var(--color-primary)' : 'var(--color-neutral-600)',
                  backgroundColor: isActive ? 'var(--color-primary-light)' : 'transparent',
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{user?.name}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-600)' }}>
              {user?.email}
            </div>
          </div>

          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
