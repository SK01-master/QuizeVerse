import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Grid3x3,
  Home,
  MessageSquareHeart,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/categories', label: 'Categories', icon: Grid3x3 },
  { to: '/quiz', label: 'Quiz', icon: Sparkles },
  { to: '/history', label: 'History', icon: BarChart3 },
] as const;

export function BottomNav() {
  const location = useLocation();
  const theme = useQuizStore((s) => s.theme);
  const soundEnabled = useQuizStore((s) => s.soundEnabled);
  const timerEnabled = useQuizStore((s) => s.timerEnabled);
  const timerSeconds = useQuizStore((s) => s.timerSeconds);
  const toggleTheme = useQuizStore((s) => s.toggleTheme);
  const toggleSound = useQuizStore((s) => s.toggleSound);
  const setTimerEnabled = useQuizStore((s) => s.setTimerEnabled);
  const openFeedbackModal = useQuizStore((s) => s.openFeedbackModal);
  const openAuthModal = useQuizStore((s) => s.openAuthModal);
  const user = useQuizStore((s) => s.user);
  const profile = useQuizStore((s) => s.profile);

  return (
    <nav
      aria-label="Primary Navigation"
      className="sticky bottom-0 z-30 mt-auto flex w-full shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#090a14]/95 px-4 py-2.5 text-white backdrop-blur-xl sm:flex-nowrap sm:gap-3 sm:px-6"
    >
      {/* Upgraded Mindverse 3D glass-cube brand mark */}
      <NavLink
        to="/"
        className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
        aria-label="QuizVerse Home"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/25 bg-gradient-to-br from-[#4357C7] via-[#7869E8] to-[#B9C9FF] shadow-[0_6px_18px_rgba(120,105,232,0.42),inset_0_1px_0_rgba(255,255,255,0.6)] transition-transform duration-200 group-hover:scale-105">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" aria-hidden="true">
            <path
              d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
          </svg>
        </span>
        <span className="font-display text-sm font-semibold tracking-tight text-white">
          Quiz<span className="text-[#b9c9ff]">Verse</span>
        </span>
      </NavLink>

      {/* Center navigation links with animated active pill */}
      <div className="flex items-center gap-0.5 sm:gap-1 lg:gap-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={`relative flex min-h-[34px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 lg:text-[13px] ${
                isActive ? 'text-white' : 'text-[#9aa3c2] hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-white/15 bg-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                  aria-hidden="true"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="relative z-10 hidden sm:inline">{label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => openFeedbackModal()}
          className="flex min-h-[34px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#9aa3c2] transition-colors hover:bg-white/[0.06] hover:text-white sm:px-3 lg:text-[13px]"
          aria-label="Feedback"
        >
          <MessageSquareHeart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline">Feedback</span>
        </button>

        {profile?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive: adminActive }) =>
              `flex min-h-[34px] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 lg:text-[13px] ${
                adminActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-amber-300/80 hover:bg-amber-500/10 hover:text-amber-200'
              }`
            }
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Admin</span>
          </NavLink>
        )}
      </div>

      {/* Right utility controls */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={openAuthModal}
          title={
            user ? `Signed in as ${profile?.displayName ?? user.email}` : 'Sign in / Create account'
          }
          aria-label={user ? 'Open account settings' : 'Sign in'}
          className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-all ${
            user
              ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              : 'border-white/15 bg-white/[0.08] text-white hover:border-white/25 hover:bg-white/[0.14]'
          }`}
        >
          <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden max-w-[84px] truncate sm:inline">
            {user ? (profile?.displayName ?? 'Account') : 'Sign In'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTimerEnabled(!timerEnabled)}
          title={timerEnabled ? `Timer On (${timerSeconds}s per question)` : 'Timer Off'}
          aria-label={timerEnabled ? 'Disable question timer' : 'Enable question timer'}
          aria-pressed={timerEnabled}
          className={`flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-all ${
            timerEnabled
              ? 'border-[#b9c9ff]/25 bg-[#4357C7]/30 text-[#dce4ff] hover:bg-[#4357C7]/45'
              : 'border-white/10 text-[#7d86a6] hover:bg-white/[0.08] hover:text-white'
          }`}
        >
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline font-mono">
            {timerEnabled ? `${timerSeconds}s` : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-pressed={soundEnabled}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#a1a8c4] transition-all hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#a1a8c4] transition-all hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </nav>
  );
}
