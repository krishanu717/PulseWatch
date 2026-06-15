export default function StatCard({ icon: Icon, label, value, sub, color = 'var(--color-accent)', bgColor }) {
  const bg = bgColor || (color === 'var(--color-success)' ? 'var(--color-success-bg)' :
    color === 'var(--color-danger)' ? 'var(--color-danger-bg)' :
    color === 'var(--color-warning)' ? 'var(--color-warning-bg)' :
    'rgba(108, 92, 231, 0.1)');

  return (
    <div
      style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: '14px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'border-color 0.2s ease, transform 0.2s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
          {label}
        </span>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} color={color} />
        </div>
      </div>
      <div>
        <div style={{ fontSize: '28px', fontWeight: 700, lineHeight: 1.2 }}>{value}</div>
        {sub && (
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>
            {sub}
          </span>
        )}
      </div>
    </div>
  );
}
