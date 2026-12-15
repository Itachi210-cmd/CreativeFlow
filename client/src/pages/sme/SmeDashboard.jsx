import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SmeDashboard() {
  const { user } = useAuth();

  return (
    <AppLayout
      title="SME Workspace"
      subtitle={`Signed in as ${user?.name} — gather references and review designer submissions.`}
    >
      <section className="card">
        <span className="badge badge-warning" style={{ marginBottom: '12px' }}>
          SME Panel Ready
        </span>
        <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
          No assigned tasks yet
        </h2>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
          Tasks assigned to you for reference gathering and creative quality review will appear here
          in the next phase.
        </p>
      </section>
    </AppLayout>
  );
}
