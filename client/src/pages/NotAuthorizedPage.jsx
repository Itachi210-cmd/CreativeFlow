import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';

export default function NotAuthorizedPage() {
  const { user } = useAuth();
  const homePath = user ? getRoleHomePath(user.role) : '/login';

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <section
        className="card"
        style={{
          maxWidth: '440px',
          width: '100%',
          padding: '32px',
          display: 'grid',
          gap: '16px',
          justifyItems: 'start',
        }}
      >
        <span className="badge badge-danger">
          <Icon name="xCircle" size={14} />
          <span className="mono-meta">403</span>
          <span>Not authorized</span>
        </span>
        <div style={{ display: 'grid', gap: '8px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 500, letterSpacing: '-0.02em' }}>
            Access denied
          </h1>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Your current role ({user?.role || 'Guest'}) does not have permission to view this page.
          </p>
        </div>
        <Link to={homePath} className="btn btn-primary">
          <Icon name="arrowLeft" size={16} />
          <span>Go to my workspace</span>
        </Link>
      </section>
    </main>
  );
}
