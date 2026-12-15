const CREATIVE_TYPE_BADGES = {
  image: { label: 'Image', icon: '🖼', className: 'badge-info' },
  video: { label: 'Video', icon: '🎬', className: 'badge-warning' },
  pdf: { label: 'PDF', icon: '📄', className: 'badge-danger' },
  link: { label: 'Link', icon: '🔗', className: 'badge-primary' },
};

export default function CreativeList({ creatives = [], isCompleted = false }) {
  if (creatives.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
        No creatives submitted yet.
      </p>
    );
  }

  const ordered = [...creatives].sort((a, b) => (b.version || 0) - (a.version || 0));

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
      {ordered.map((item, idx) => {
        const meta = CREATIVE_TYPE_BADGES[item.type] || CREATIVE_TYPE_BADGES.link;
        const isLatest = idx === 0;
        const isFinalApproved = isCompleted && isLatest;

        return (
          <li
            key={`${item.version}-${item.url}-${idx}`}
            style={{
              border: isFinalApproved
                ? '2px solid var(--color-success)'
                : isLatest
                  ? '1px solid var(--color-primary)'
                  : '1px solid var(--color-neutral-200)',
              backgroundColor: isFinalApproved ? 'var(--color-success-light)' : 'transparent',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              display: 'grid',
              gap: '8px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">v{item.version || ordered.length - idx}</span>
                <span className={`badge ${meta.className}`}>
                  <span aria-hidden="true">{meta.icon}</span>
                  {meta.label}
                </span>
                {isFinalApproved ? (
                  <span className="badge badge-success">✓ Final Approved Creative</span>
                ) : isLatest ? (
                  <span className="badge badge-info">Latest</span>
                ) : null}
              </div>
              {item.submittedAt && (
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-neutral-600)' }}>
                  {new Date(item.submittedAt).toLocaleString()}
                </span>
              )}
            </div>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 'var(--text-sm)',
                fontWeight: 500,
                wordBreak: 'break-all',
              }}
            >
              {item.url}
            </a>

            {item.note && (
              <p
                style={{
                  margin: 0,
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-neutral-600)',
                }}
              >
                {item.note}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
