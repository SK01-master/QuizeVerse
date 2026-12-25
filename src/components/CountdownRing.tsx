interface CountdownRingProps {
  remaining: number;
  total: number;
  size?: number;
  strokeWidth?: number;
}

export function CountdownRing({
  remaining,
  total,
  size = 54,
  strokeWidth = 4.5,
}: CountdownRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const offset = circumference * (1 - progress);

  const isUrgent = remaining <= 7;
  const isWarning = !isUrgent && remaining <= 12;
  const strokeColor = isUrgent ? '#fb7185' : isWarning ? '#f59e0b' : '#ffffff';

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="timer"
      aria-live="off"
      aria-label={`${remaining} seconds remaining`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 320ms linear, stroke 240ms ease' }}
        />
      </svg>
      <span
        className={`absolute font-mono text-xs font-semibold ${
          isUrgent ? 'text-rose-200 animate-pulse' : 'text-white'
        }`}
      >
        {remaining}s
      </span>
    </div>
  );
}
