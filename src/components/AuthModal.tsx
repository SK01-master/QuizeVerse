import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  CloudUpload,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuizStore } from '@/store/useQuizStore';
import { localResultsRepository } from '@/utils/storage';
import { updateUserProfile } from '@/utils/supabaseStorage';

export function AuthModal() {
  const isOpen = useQuizStore((s) => s.authModalOpen);
  const closeModal = useQuizStore((s) => s.closeAuthModal);
  const user = useQuizStore((s) => s.user);
  const profile = useQuizStore((s) => s.profile);
  const signOut = useQuizStore((s) => s.signOut);
  const refreshProfile = useQuizStore((s) => s.refreshProfile);
  const migrateGuestResults = useQuizStore((s) => s.migrateGuestResultsToAccount);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setNotice(null);
    setGuestCount(localResultsRepository.getAll().length);
    if (profile) {
      setDisplayName(profile.displayName);
      setShowOnLeaderboard(profile.showOnLeaderboard);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, profile, closeModal]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase is not configured in .env yet.');
      return;
    }

    setError(null);
    setNotice(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && displayName.trim().length < 2) {
      setError('Please enter a display name (at least 2 characters).');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        setPassword('');
        setNotice('Signed in! Your attempts will now sync to Supabase.');
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
          },
        });
        if (signUpErr) throw signUpErr;
        setPassword('');
        if (data.session) {
          setNotice('Account created and signed in!');
        } else {
          setNotice('Account created! Check your email inbox to confirm before signing in.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setNotice(null);

    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }

    setBusy(true);
    try {
      await updateUserProfile(user.id, { displayName, showOnLeaderboard });
      await refreshProfile();
      setNotice('Profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleMigrate = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const migrated = await migrateGuestResults();
      setGuestCount(0);
      setNotice(`Synced ${migrated} guest attempt${migrated === 1 ? '' : 's'} to your account.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not migrate guest history.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div
            className="absolute inset-0 bg-[#050816]/80 backdrop-blur-xl"
            onClick={closeModal}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="glass-gradient-ring relative z-10 w-full max-w-md rounded-[26px] border border-white/40 bg-white/[0.95] p-6 text-[var(--color-ink)] shadow-glass-lg backdrop-blur-2xl dark:border-white/20 dark:bg-[#0d142c]/[0.96] sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                  <UserCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{user ? 'Account Connected' : 'Supabase Auth'}</span>
                </div>
                <h2 id="auth-modal-title" className="text-2xl font-bold tracking-tight">
                  {user ? (
                    <>
                      Your <span className="italic font-medium text-brand-500">profile</span>
                    </>
                  ) : mode === 'signin' ? (
                    <>
                      Welcome <span className="italic font-medium text-brand-500">back</span>
                    </>
                  ) : (
                    <>
                      Create <span className="italic font-medium text-brand-500">account</span>
                    </>
                  )}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close account modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-surface-border)] text-[var(--color-ink-soft)] transition hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{profile?.displayName ?? 'Learner'}</p>
                    <p className="truncate text-xs text-[var(--color-ink-muted)]">{user.email}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      profile?.role === 'admin'
                        ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200'
                    }`}
                  >
                    {profile?.role ?? 'user'}
                  </span>
                </div>

                {guestCount > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleMigrate}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-brand-500/30 bg-brand-500/10 px-4 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-500/20 dark:text-brand-200"
                  >
                    <CloudUpload className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Sync {guestCount} local guest attempt{guestCount === 1 ? '' : 's'} to cloud
                    </span>
                  </button>
                )}

                <form onSubmit={handleProfileSave} className="space-y-3">
                  <div>
                    <label
                      htmlFor="auth-display-name-edit"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                    >
                      Display Name
                    </label>
                    <input
                      id="auth-display-name-edit"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      maxLength={80}
                      className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--color-ink-soft)]">
                    <input
                      type="checkbox"
                      checked={showOnLeaderboard}
                      onChange={(e) => setShowOnLeaderboard(e.target.checked)}
                      className="h-4 w-4 accent-brand-500"
                    />
                    <span>Show my best scores on the public leaderboard</span>
                  </label>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300"
                    >
                      {error}
                    </p>
                  )}

                  {notice && (
                    <p className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{notice}</span>
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {profile?.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={closeModal}
                          className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/25 dark:text-amber-300"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Admin</span>
                        </Link>
                      )}
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2 text-xs font-bold text-white shadow-glow transition hover:bg-brand-600 disabled:opacity-60"
                      >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                        <span>Save Profile</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 rounded-full bg-[var(--color-surface-subtle)] p-1 border border-[var(--color-surface-border)]">
                  {(['signin', 'signup'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setError(null);
                        setNotice(null);
                      }}
                      className={`rounded-full py-2 text-xs font-semibold transition ${
                        mode === tab
                          ? 'bg-brand-500 text-white shadow-sm'
                          : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {tab === 'signin' ? 'Sign In' : 'Sign Up'}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3" noValidate>
                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-display-name"
                        className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                      >
                        Display Name
                      </label>
                      <input
                        id="auth-display-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Alex Rivera"
                        maxLength={80}
                        className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none focus:border-brand-500"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                    >
                      Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300"
                    >
                      {error}
                    </p>
                  )}

                  {notice && (
                    <p className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{notice}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white shadow-glow transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                  </button>

                  <p className="pt-1 text-center text-[11px] text-[var(--color-ink-muted)]">
                    Guest mode stays available anytime — sign in to sync scores across devices and
                    appear on the global leaderboard.
                  </p>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
