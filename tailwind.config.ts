import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Sora"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: 'var(--color-brand)',
          50: '#F2F4FF',
          100: '#E3E9FF',
          200: '#B9C9FF',
          300: '#97AAFF',
          400: '#7869E8',
          500: '#4357C7',
          600: '#3748B0',
          700: '#2D3A90',
          800: '#232B6E',
          900: '#17182C',
        },
        mind: {
          royal: '#4357C7',
          lavender: '#7869E8',
          ice: '#B9C9FF',
          midnight: '#17182C',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          soft: 'var(--color-ink-soft)',
          muted: 'var(--color-ink-muted)',
        },
        surface: {
          DEFAULT: 'var(--color-surface)',
          card: 'var(--color-surface-card)',
          subtle: 'var(--color-surface-subtle)',
          border: 'var(--color-surface-border)',
          frame: 'var(--color-frame)',
        },
        relational: {
          DEFAULT: '#D584B8',
          soft: '#FBF0F8',
          deep: '#8E497A',
        },
        technical: {
          DEFAULT: '#4357C7',
          soft: '#EEF2FF',
          deep: '#2C3C9C',
        },
        mathematical: {
          DEFAULT: '#7869E8',
          soft: '#F1EEFF',
          deep: '#4F42B5',
        },
      },
      borderRadius: {
        shell: '30px',
        bento: '24px',
        card: '20px',
        pill: '9999px',
      },
      boxShadow: {
        glass: '0 10px 36px rgba(23, 24, 44, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.36)',
        'glass-lg':
          '0 24px 64px rgba(23, 24, 44, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
        'bento-frame': '0 32px 96px rgba(10, 11, 24, 0.42)',
        glow: '0 0 28px rgba(120, 105, 232, 0.32)',
        'glow-success': '0 0 28px rgba(16, 185, 129, 0.32)',
        'glow-error': '0 0 28px rgba(244, 63, 94, 0.32)',
      },
      keyframes: {
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(26px, -20px) scale(1.06)' },
          '66%': { transform: 'translate(-18px, 16px) scale(0.96)' },
        },
        ambientShift: {
          '0%, 100%': { opacity: '0.42', transform: 'scale(1)' },
          '50%': { opacity: '0.62', transform: 'scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        blob: 'blob 14s ease-in-out infinite',
        'blob-slow': 'blob 20s ease-in-out infinite reverse',
        'ambient-shift': 'ambientShift 10s ease-in-out infinite',
        shimmer: 'shimmer 2.8s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
