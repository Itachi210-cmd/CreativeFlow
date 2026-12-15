import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BrandMark, Icon } from '../../components/Icon.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getRoleHomePath } from '../../utils/rolePaths.js';

const WORKFLOW_STAGES = [
  { step: '01', role: 'Admin', detail: 'Create campaign brief and assign SME' },
  { step: '02', role: 'SME', detail: 'Curate reference links for Admin approval' },
  { step: '03', role: 'Designer', detail: 'Produce and submit versioned creatives' },
  { step: '04', role: 'Sign-off', detail: 'SME review followed by Admin final approval' },
];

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
      setError('Enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      showToast(`Signed in as ${loggedInUser.name}`, 'success');
      navigate(getRoleHomePath(loggedInUser.role), { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message || 'Unable to sign in. Check your credentials and try again.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="workflow-preview" aria-label="CreativeFlow workflow overview">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
          <BrandMark size={32} />
          <span style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '-0.01em' }}>
            CreativeFlow
          </span>
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          <h1
            style={{
              margin: 0,
              fontSize: '36px',
              fontWeight: 500,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              maxWidth: '16ch',
            }}
          >
            Creative approvals, in one proofing room
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--text-base)',
              color: 'var(--color-text-secondary)',
              maxWidth: '46ch',
            }}
          >
            Admins, Social Media Executives, and Designers move campaign briefs from reference
            curation through versioned sign-off without losing revision feedback.
          </p>
        </div>

        <div className="workflow-stages">
          {WORKFLOW_STAGES.map((item) => (
            <div key={item.step} className="workflow-stage-row">
              <span className="meta-stamp">{item.step}</span>
              <span style={{ color: 'var(--color-text-primary)' }}>{item.detail}</span>
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 500,
                  color: 'var(--color-text-muted)',
                }}
              >
                {item.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section
        className="card"
        aria-label="Sign in"
        style={{ width: '100%', padding: '32px', display: 'grid', gap: '24px' }}
      >
        <div style={{ display: 'grid', gap: '4px' }}>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 500, letterSpacing: '-0.01em' }}>
            Sign in
          </h2>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Use your workspace credentials to open your role panel
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
          {error && (
            <div className="alert-error" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon name="alert" size={16} />
                <span>{error}</span>
              </div>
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
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-accent"
            disabled={submitting}
            style={{ width: '100%', minHeight: '40px', marginTop: '8px' }}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
