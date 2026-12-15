const TYPE_BADGES = {
  image: { label: 'Image', icon: '🖼', className: 'badge-info' },
  video: { label: 'Video', icon: '🎬', className: 'badge-warning' },
  link: { label: 'Link', icon: '🔗', className: 'badge-primary' },
};

export default function ReferenceList({ references = [] }) {
  if (references.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-600)' }}>
        No references added yet.
      </p>
    );
  }

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
      {references.map((ref, idx) => {
        const meta = TYPE_BADGES[ref.type] || TYPE_BADGES.link;
        return (
          <li
            key={`${ref.url}-${idx}`}
            style={{
              border: '1px solid var(--color-neutral-200)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              display: 'grid',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className={`badge ${meta.className}`}>
                <span aria-hidden="true">{meta.icon}</span>
                {meta.label}
              </span>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  wordBreak: 'break-all',
                }}
              >
                {ref.url}
              </a>
            </div>
            {ref.note && (
              <p
                style={{
                  margin: 0,
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-neutral-600)',
                }}
              >
                {ref.note}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
