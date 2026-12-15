import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function getActiveRejection(task) {
  if (task.status === 'REFERENCE_REJECTED' && task.referenceRejectionReason) {
    return { label: 'Reference feedback', text: task.referenceRejectionReason };
  }
  if (task.status === 'DESIGN_REJECTED_BY_SME' && task.smeRejectionReason) {
    return { label: 'SME feedback', text: task.smeRejectionReason };
  }
  if (task.status === 'DESIGN_REJECTED_BY_ADMIN' && task.adminRejectionReason) {
    return { label: 'Admin feedback', text: task.adminRejectionReason };
  }
  return null;
}

export default function TaskCard({ task, detailBasePath }) {
  const taskId = task.id || task._id;
  const referenceCount = task.references?.length || 0;
  const creativeCount = task.creatives?.length || 0;
  const rejection = getActiveRejection(task);

  return (
    <article
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '16px',
      }}
    >
      <div style={{ display: 'grid', gap: '10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 600 }}>{task.title}</h3>
          <StatusBadge status={task.status} />
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 'var(--text-sm)',
            color: 'var(--color-neutral-600)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {task.description}
        </p>

        {rejection && (
          <div
            style={{
              backgroundColor: 'var(--color-danger-light)',
              color: '#991b1b',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              fontSize: 'var(--text-xs)',
            }}
          >
            <strong>{rejection.label}:</strong> {rejection.text}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          paddingTop: '12px',
          borderTop: '1px solid var(--color-neutral-200)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-neutral-600)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'grid', gap: '2px' }}>
          <span>
            <strong>SME:</strong> {task.assignedSME?.name || 'Unassigned'}
          </span>
          <span>
            <strong>Designer:</strong> {task.assignedDesigner?.name || 'Not assigned'} ·{' '}
            {referenceCount} {referenceCount === 1 ? 'ref' : 'refs'}
            {creativeCount > 0 ? ` · creative v${creativeCount}` : ''}
          </span>
        </div>

        <Link to={`${detailBasePath}/${taskId}`} className="btn btn-secondary btn-sm">
          Open Task →
        </Link>
      </div>
    </article>
  );
}
