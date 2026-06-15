export default function StatusBadge({ status }) {
  const isUp = status === 'up' || status === true || status === 'active';
  const isDown = status === 'down' || status === false || status === 'inactive';

  const color = isUp ? 'var(--color-success)' : isDown ? 'var(--color-danger)' : 'var(--color-warning)';
  const bg = isUp ? 'var(--color-success-bg)' : isDown ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)';
  const label = isUp ? 'Up' : isDown ? 'Down' : 'Unknown';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 600,
        color,
        background: bg,
      }}
    >
      <span
        className="animate-pulse-dot"
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: color,
          display: 'inline-block',
        }}
      />
      {label}
    </span>
  );
}
