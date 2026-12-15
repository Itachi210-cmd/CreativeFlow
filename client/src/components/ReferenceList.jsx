import { Icon } from './Icon.jsx';

const TYPE_META = {
  image: { label: 'Image', icon: 'image' },
  video: { label: 'Video', icon: 'video' },
  link: { label: 'Link', icon: 'link' },
};

export default function ReferenceList({ references = [] }) {
  if (references.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
        No references added yet
      </p>
    );
  }

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
      {references.map((ref, idx) => {
        const meta = TYPE_META[ref.type] || TYPE_META.link;
        return (
          <li
            key={`${ref.url}-${idx}`}
            className="inset-item"
            style={{
              padding: '12px 16px',
              display: 'grid',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span className="badge badge-neutral">
                <Icon name={meta.icon} size={14} />
                <span>{meta.label}</span>
              </span>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  wordBreak: 'break-all',
                }}
              >
                <span>{ref.url}</span>
                <Icon name="external" size={14} />
              </a>
            </div>
            {ref.note && (
              <p
                style={{
                  margin: 0,
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-secondary)',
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
