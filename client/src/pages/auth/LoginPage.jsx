import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getRoleHomePath } from '../../utils/rolePaths.js';

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
      navigate(getRoleHomePath(loggedInUser.role), { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message || 'Unable to sign in. Please check your credentials.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
      }}
    >
      <section className="card" style={{ width: '100%', maxWidth: '420px', padding: '32px' }}>
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <div
            aria-hidden="true"
            style={{
              width: '44px',
              height: '44px',
              margin: '0 auto 12px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-primary)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontSize: 'var(--text-base)',
              fontWeight: 600,
            }}
          >
            CF
          </div>
          <h1 style={{ margin: 0, fontSize: 'var(--text-xl)', fontWeight: 600 }}>
            Sign in to CreativeFlow
          </h1>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: 'var(--text-sm)',
              color: 'var(--color-neutral-600)',
            }}
          >
            Manage creative tasks, references, and approvals in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="login-email" className="form-label">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              className="form-input"
              placeholder="you@creativeflow.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', marginTop: '4px' }}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
