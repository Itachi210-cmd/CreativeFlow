import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const target = isAuthenticated && user ? getRoleHomePath(user.role) : '/login';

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
        <span className="badge badge-warning">
          <Icon name="alert" size={14} />
          <span className="mono-meta">404</span>
          <span>Not found</span>
        </span>
        <div style={{ display: 'grid', gap: '8px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 500, letterSpacing: '-0.02em' }}>
            Page not found
          </h1>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            The page you requested does not exist or has been moved.
          </p>
        </div>
        <Link to={target} className="btn btn-primary">
          <Icon name="arrowLeft" size={16} />
          <span>{isAuthenticated ? 'Back to dashboard' : 'Go to sign in'}</span>
        </Link>
      </section>
    </main>
  );
}
