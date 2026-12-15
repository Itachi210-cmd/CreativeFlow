import StatusBadge from './StatusBadge.jsx';

export default function HistoryTimeline({ history = [] }) {
  if (history.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
        No activity recorded yet.
      </p>
    );
  }

  const ordered = [...history].reverse();

  return (
    <ul className="timeline">
      {ordered.map((entry, idx) => (
        <li key={`${entry.at}-${idx}`} className="timeline-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <StatusBadge status={entry.to} />
            {entry.from && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-600)' }}>
                from {entry.from}
              </span>
            )}
          </div>
          <div
            style={{
              marginTop: '4px',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-neutral-600)',
            }}
          >
            {entry.actor?.name || 'System'} ({entry.actor?.role || '—'}) ·{' '}
            {entry.at ? new Date(entry.at).toLocaleString() : ''}
          </div>
          {entry.reason && (
            <div
              style={{
                marginTop: '6px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-danger-light)',
                color: '#991b1b',
                fontSize: 'var(--text-xs)',
              }}
            >
              Reason: {entry.reason}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
