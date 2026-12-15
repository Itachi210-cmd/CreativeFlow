import { Icon } from './Icon.jsx';

const CREATIVE_TYPE_META = {
  image: { label: 'Image', icon: 'image' },
  video: { label: 'Video', icon: 'video' },
  pdf: { label: 'PDF', icon: 'file' },
  link: { label: 'Link', icon: 'link' },
};

export default function CreativeList({ creatives = [], isCompleted = false }) {
  if (creatives.length === 0) {
    return (
      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
        No creatives submitted yet
      </p>
    );
  }

  const ordered = [...creatives].sort((a, b) => (b.version || 0) - (a.version || 0));

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '12px' }}>
      {ordered.map((item, idx) => {
        const meta = CREATIVE_TYPE_META[item.type] || CREATIVE_TYPE_META.link;
        const isLatest = idx === 0;
        const isFinalApproved = isCompleted && isLatest;
        const versionNum = item.version || ordered.length - idx;

        return (
          <li
            key={`${item.version}-${item.url}-${idx}`}
            style={{
              border: '1px solid',
              borderColor: isFinalApproved
                ? 'var(--color-success-border)'
                : isLatest
                  ? 'var(--color-border-strong)'
                  : 'var(--color-border)',
              borderLeft: isFinalApproved
                ? '3px solid var(--color-success)'
                : isLatest
                  ? '3px solid var(--color-primary)'
                  : '1px solid var(--color-border)',
              backgroundColor: isFinalApproved
                ? 'var(--color-success-light)'
                : 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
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
                <span className="meta-stamp">v{versionNum}</span>
                <span className="badge badge-neutral">
                  <Icon name={meta.icon} size={14} />
                  <span>{meta.label}</span>
                </span>
                {isFinalApproved ? (
                  <span className="badge badge-success">
                    <Icon name="check" size={14} />
                    <span>Final approved</span>
                  </span>
                ) : isLatest ? (
                  <span className="badge badge-primary">Latest</span>
                ) : null}
              </div>
              {item.submittedAt && (
                <span
                  className="mono-meta"
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}
                >
                  {new Date(item.submittedAt).toLocaleString()}
                </span>
              )}
            </div>

            <a
              href={item.url}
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
              <span>{item.url}</span>
              <Icon name="external" size={14} />
            </a>

            {item.note && (
              <p
                style={{
                  margin: 0,
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-secondary)',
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
