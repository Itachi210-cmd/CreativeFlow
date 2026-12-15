import { getStatusConfig } from '../utils/statusConfig.js';
import StatusBadge from './StatusBadge.jsx';

export default function HistoryTimeline({ history = [] }) {
  if (history.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
        No activity recorded yet
      </p>
    );
  }

  const ordered = [...history].reverse();

  return (
    <ul className="timeline">
      {ordered.map((entry, idx) => {
        const fromLabel = entry.from ? getStatusConfig(entry.from).label : null;
        return (
          <li key={`${entry.at}-${idx}`} className="timeline-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <StatusBadge status={entry.to} />
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                {fromLabel ? `from ${fromLabel}` : 'Task created'}
              </span>
            </div>
            <div
              style={{
                marginTop: '4px',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <span>
                {entry.actor?.name || 'System'} ({entry.actor?.role || '—'})
              </span>
              {entry.at && (
                <span className="mono-meta" style={{ color: 'var(--color-text-muted)' }}>
                  {new Date(entry.at).toLocaleString()}
                </span>
              )}
            </div>
            {entry.reason && (
              <div
                style={{
                  marginTop: '8px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-danger-light)',
                  border: '1px solid var(--color-danger-border)',
                  color: 'var(--color-danger-ink)',
                  fontSize: 'var(--text-xs)',
                }}
              >
                <strong>Reason:</strong> {entry.reason}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
