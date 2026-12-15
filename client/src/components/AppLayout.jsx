import Navbar from './Navbar.jsx';

export default function AppLayout({ title, subtitle, children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '32px 24px',
        }}
      >
        {(title || subtitle) && (
          <div style={{ marginBottom: '24px' }}>
            {title && (
              <h1 style={{ margin: 0, fontSize: 'var(--text-xl)', fontWeight: 600 }}>{title}</h1>
            )}
            {subtitle && (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-neutral-600)',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
