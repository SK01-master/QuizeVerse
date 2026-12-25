import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'translucent' | 'strong' | 'solid';
  shine?: boolean;
  ring?: boolean;
  refract?: boolean;
}

export function GlassCard({
  children,
  className = '',
  variant = 'translucent',
  shine = true,
  ring = true,
  refract = false,
  onMouseMove,
  onMouseLeave,
  ...rest
}: GlassCardProps) {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (shine) {
      const rect = e.currentTarget.getBoundingClientRect();
      setSpot({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
        active: true,
      });
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: MouseEvent<HTMLDivElement>) => {
    if (shine) setSpot((prev) => ({ ...prev, active: false }));
    onMouseLeave?.(e);
  };

  const surfaceClass =
    variant === 'strong'
      ? 'glass-surface-strong'
      : variant === 'solid'
        ? 'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] shadow-sm'
        : 'glass-surface';

  return (
    <div
      className={`${surfaceClass} ${ring ? 'glass-gradient-ring' : ''} ${
        refract ? 'glass-refract' : ''
      } rounded-bento ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      {shine && (
        <div
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(255, 255, 255, 0.24), transparent 62%)`,
          }}
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
