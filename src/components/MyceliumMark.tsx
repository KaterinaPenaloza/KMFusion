const nodes = [
  [32, 12],
  [51, 26],
  [44, 50],
  [20, 50],
  [13, 26],
] as const;

export function MyceliumMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        {nodes.map(([x, y]) => (
          <line key={`${x}-${y}`} x1="32" y1="32" x2={x} y2={y} />
        ))}
      </g>
      <g fill="currentColor">
        <circle cx="32" cy="32" r="7" />
        {nodes.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" />
        ))}
      </g>
    </svg>
  );
}
