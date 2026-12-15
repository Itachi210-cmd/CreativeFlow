import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const target = isAuthenticated && user ? getRoleHomePath(user.role) : '/login';

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <section className="card" style={{ maxWidth: '460px', width: '100%', textAlign: 'center' }}>
        <span className="badge badge-warning" style={{ marginBottom: '12px' }}>
          404 · Not Found
        </span>
        <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-xl)', fontWeight: 600 }}>
          Page Not Found
        </h1>
        <p
          style={{
            margin: '0 0 20px',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-neutral-600)',
          }}
        >
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to={target} className="btn btn-primary">
          {isAuthenticated ? 'Back to Dashboard' : 'Go to Login'}
        </Link>
      </section>
    </main>
  );
}
