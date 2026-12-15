import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function DesignerDashboard() {
  const { user } = useAuth();

  return (
    <AppLayout
      title="Designer Studio"
      subtitle={`Signed in as ${user?.name} — view approved references and submit creative assets.`}
    >
      <section className="card">
        <span className="badge badge-success" style={{ marginBottom: '12px' }}>
          Designer Panel Ready
        </span>
        <h2 style={{ margin: '0 0 8px', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
          No creative assignments yet
        </h2>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
          Tasks assigned after reference approval, along with SME and Admin feedback, will appear
          here in the next phase.
        </p>
      </section>
    </AppLayout>
  );
}
