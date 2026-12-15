import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHomePath } from '../utils/rolePaths.js';

export default function NotAuthorizedPage() {
  const { user } = useAuth();
  const homePath = user ? getRoleHomePath(user.role) : '/login';

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <section className="card" style={{ maxWidth: '460px', width: '100%', textAlign: 'center' }}>
        <span className="badge badge-danger" style={{ marginBottom: '12px' }}>
          403 · Not Authorized
        </span>
        <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-xl)', fontWeight: 600 }}>
          Access Denied
        </h1>
        <p
          style={{
            margin: '0 0 20px',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-neutral-600)',
          }}
        >
          Your current role ({user?.role || 'Guest'}) does not have permission to view this page.
        </p>
        <Link to={homePath} className="btn btn-primary">
          Go to My Workspace
        </Link>
      </section>
    </main>
  );
}
