import type { CategoryId } from '@/types';
import { MINDVERSE_CATEGORY_DISPLAY } from '@/utils/mindverseDisplay';

export function GlassCategoryIcon({ category }: { category: CategoryId }) {
  const display = MINDVERSE_CATEGORY_DISPLAY[category];

  return (
    <div
      className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/40 shadow-[0_8px_24px_rgba(23,24,44,0.22),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl"
      style={{ background: display.iconBg }}
      aria-hidden="true"
    >
      {/* Inner top glass specular highlight */}
      <span className="pointer-events-none absolute inset-x-1.5 top-1 h-2.5 rounded-full bg-white/30 blur-[2px]" />

      {category === 'relational' && (
        <svg viewBox="0 0 32 32" className="relative h-6 w-6 drop-shadow-[0_2px_6px_rgba(23,24,44,0.28)]">
          <defs>
            <linearGradient id="mv-heart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#f3cde7" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#a798f8" stopOpacity="0.82" />
            </linearGradient>
          </defs>
          <path
            d="M16 26.2c-.5 0-1-.2-1.4-.5C9.7 21.8 5.5 17.9 5.5 12.6 5.5 8.9 8.3 6 11.9 6c2 0 3.3.9 4.1 2.2C16.8 6.9 18.1 6 20.1 6c3.6 0 6.4 2.9 6.4 6.6 0 5.3-4.2 9.2-9.1 13.1-.4.3-.9.5-1.4.5z"
            fill="url(#mv-heart)"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="1"
          />
          <ellipse cx="11.4" cy="11.1" rx="2.1" ry="1.2" transform="rotate(-28 11.4 11.1)" fill="#ffffff" opacity="0.7" />
        </svg>
      )}

      {category === 'technical' && (
        <svg viewBox="0 0 32 32" className="relative h-6 w-6 drop-shadow-[0_2px_6px_rgba(23,24,44,0.28)]">
          <defs>
            <linearGradient id="mv-chip" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#b9c9ff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#4357c7" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          {/* Leads */}
          <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round">
            <line x1="12" y1="4.5" x2="12" y2="8" />
            <line x1="16" y1="4.5" x2="16" y2="8" />
            <line x1="20" y1="4.5" x2="20" y2="8" />
            <line x1="12" y1="24" x2="12" y2="27.5" />
            <line x1="16" y1="24" x2="16" y2="27.5" />
            <line x1="20" y1="24" x2="20" y2="27.5" />
            <line x1="4.5" y1="12" x2="8" y2="12" />
            <line x1="4.5" y1="16" x2="8" y2="16" />
            <line x1="4.5" y1="20" x2="8" y2="20" />
            <line x1="24" y1="12" x2="27.5" y2="12" />
            <line x1="24" y1="16" x2="27.5" y2="16" />
            <line x1="24" y1="20" x2="27.5" y2="20" />
          </g>
          {/* Outer chip body */}
          <rect
            x="8"
            y="8"
            width="16"
            height="16"
            rx="4"
            fill="url(#mv-chip)"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1"
          />
          {/* Inner core die */}
          <rect x="12.5" y="12.5" width="7" height="7" rx="2" fill="#ffffff" fillOpacity="0.88" />
        </svg>
      )}

      {category === 'mathematical' && (
        <svg viewBox="0 0 32 32" className="relative h-6 w-6 drop-shadow-[0_2px_6px_rgba(23,24,44,0.28)]">
          <defs>
            <linearGradient id="mv-prism-a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#b9c9ff" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="mv-prism-b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c5bcff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7869e8" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <polygon
            points="16,4 27,12 16,18 5,12"
            fill="url(#mv-prism-a)"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="0.9"
          />
          <polygon
            points="5,12 16,18 16,28"
            fill="rgba(185,201,255,0.58)"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="0.9"
          />
          <polygon
            points="27,12 16,18 16,28"
            fill="url(#mv-prism-b)"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="0.9"
          />
        </svg>
      )}
    </div>
  );
}
