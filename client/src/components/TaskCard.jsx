import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';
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
      className="card card-compact"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '16px',
      }}
    >
      <div style={{ display: 'grid', gap: '12px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 500, lineHeight: 1.35 }}>
            {task.title}
          </h3>
          <StatusBadge status={task.status} />
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-secondary)',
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
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              backgroundColor: 'var(--color-danger-light)',
              border: '1px solid var(--color-danger-border)',
              color: 'var(--color-danger-ink)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              fontSize: 'var(--text-xs)',
            }}
          >
            <Icon name="alert" size={14} />
            <span>
              <strong>{rejection.label}:</strong> {rejection.text}
            </span>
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
          borderTop: '1px solid var(--color-border)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-secondary)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'grid', gap: '4px' }}>
          <span>
            <span style={{ color: 'var(--color-text-muted)' }}>SME:</span>{' '}
            <span style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
              {task.assignedSME?.name || 'Unassigned'}
            </span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>
              <span style={{ color: 'var(--color-text-muted)' }}>Designer:</span>{' '}
              <span style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
                {task.assignedDesigner?.name || 'Unassigned'}
              </span>
            </span>
            <span className="mono-meta" style={{ color: 'var(--color-text-muted)' }}>
              {referenceCount} {referenceCount === 1 ? 'ref' : 'refs'}
              {creativeCount > 0 ? ` · v${creativeCount}` : ''}
            </span>
          </span>
        </div>

        <Link to={`${detailBasePath}/${taskId}`} className="btn btn-secondary btn-sm">
          <span>Open task</span>
          <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </article>
  );
}
