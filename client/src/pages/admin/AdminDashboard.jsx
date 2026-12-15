import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <AppLayout
      title="Admin Dashboard"
      subtitle={`Signed in as ${user?.name} — full oversight over tasks, team members, and final approvals.`}
    >
      <section className="card">
        <span className="badge badge-info" style={{ marginBottom: '12px' }}>
          Admin Panel Ready
        </span>
        <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
          No creative tasks yet
        </h2>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
          Task creation, SME assignment, reference reviews, and final approvals will appear here in
          the next phase.
        </p>
      </section>
    </AppLayout>
  );
}
