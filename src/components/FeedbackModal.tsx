import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Mail, Send, Star, X } from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';
import { sendFeedbackEmail } from '@/utils/email';
import { saveFeedbackToSupabase } from '@/utils/supabaseStorage';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { CategoryId } from '@/types';

const RATING_LABELS = ['', 'Needs work', 'Fair', 'Good', 'Great', 'Outstanding'];

export function FeedbackModal() {
  const isOpen = useQuizStore((s) => s.feedbackModalOpen);
  const closeModal = useQuizStore((s) => s.closeFeedbackModal);
  const contextCategory = useQuizStore((s) => s.feedbackContextCategory);
  const latestResult = useQuizStore((s) => s.latestResult);
  const user = useQuizStore((s) => s.user);
  const profile = useQuizStore((s) => s.profile);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comments, setComments] = useState('');
  const [category, setCategory] = useState<CategoryId | 'general'>(contextCategory);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [modeNote, setModeNote] = useState<'emailjs' | 'api' | 'demo' | null>(null);

  useEffect(() => {
    setCategory(contextCategory);
    if (isOpen && user) {
      setName((prev) => prev || profile?.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [contextCategory, isOpen, user, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeModal]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setRating(0);
    setHoveredRating(0);
    setComments('');
    setHoneypot('');
    setError(null);
    setSuccessMsg(null);
    setModeNote(null);
  };

  const handleClose = () => {
    closeModal();
    window.setTimeout(() => {
      if (successMsg) resetForm();
      setError(null);
    }, 260);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating < 1 || rating > 5) {
      setError('Please select a star rating from 1 to 5.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    if (comments.trim().length > 1000) {
      setError('Comments must be 1,000 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        rating,
        comments,
        category,
        score: latestResult?.score,
        total: latestResult?.total,
        timestamp: new Date().toISOString(),
        honeypot,
      };

      const isSpam = honeypot.trim().length > 0;
      const dbPromise =
        isSupabaseConfigured && !isSpam
          ? saveFeedbackToSupabase(
              payload,
              user?.id ?? null,
              latestResult?.id ?? null,
            ).catch((dbErr) => {
              console.error('Supabase feedback insert failed:', dbErr);
              return 'failed' as const;
            })
          : Promise.resolve('skipped' as const);

      const [result, dbStatus] = await Promise.all([
        sendFeedbackEmail(payload),
        dbPromise,
      ]);

      if (!result.ok && dbStatus !== undefined) {
        setError(result.message);
      } else {
        const suffix =
          isSupabaseConfigured && dbStatus === undefined
            ? ' Also saved to the QuizVerse database.'
            : '';
        setSuccessMsg(`${result.message}${suffix}`);
        setModeNote(result.mode);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not send feedback right now. Please try again shortly.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoveredRating || rating;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#050816]/80 backdrop-blur-xl"
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* Liquid-glass modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="glass-gradient-ring relative z-10 w-full max-w-lg rounded-[26px] border border-white/40 bg-white/[0.94] p-6 text-[var(--color-ink)] shadow-glass-lg backdrop-blur-2xl dark:border-white/20 dark:bg-[#0d142c]/[0.95] sm:p-7"
          >
            {/* Header */}
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                  <Mail className="h-3 w-3" aria-hidden="true" />
                  <span>Direct to xlearner001@gmail.com</span>
                </div>
                <h2
                  id="feedback-modal-title"
                  className="text-2xl font-bold tracking-tight"
                >
                  Share your <span className="italic font-medium text-brand-500">feedback</span>
                </h2>
                <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
                  Help us craft even sharper questions and smoother 3D experiences.
                </p>
                {latestResult && category === latestResult.category && (
                  <p className="mt-1.5 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
                    Attaching your latest score: {latestResult.score}/{latestResult.total} (
                    {latestResult.percentage}%)
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close feedback modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-surface-border)] text-[var(--color-ink-soft)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {successMsg ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 shadow-glow-success"
                >
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-bold">Thank you for rating QuizVerse!</h3>
                <p className="mt-2 max-w-sm text-sm text-[var(--color-ink-soft)]">
                  {successMsg}
                </p>
                {modeNote === 'demo' && (
                  <p className="mt-3 rounded-xl bg-brand-100/70 px-3 py-2 text-xs text-brand-800 dark:bg-brand-500/15 dark:text-brand-200">
                    Tip: Configure <code>VITE_EMAILJS_*</code> in your <code>.env</code> file to
                    send live Gmail notifications.
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 rounded-full bg-brand-500 px-7 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600"
                >
                  Done
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Hidden honeypot field for spam protection */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="qv-website">Website</label>
                  <input
                    id="qv-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Interactive 5-Star Rating */}
                <div>
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Rating <span className="text-rose-500">*</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-1"
                      role="radiogroup"
                      aria-label="Star rating"
                    >
                      {[1, 2, 3, 4, 5].map((value) => {
                        const filled = value <= activeStar;
                        return (
                          <motion.button
                            key={value}
                            type="button"
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => setRating(value)}
                            onMouseEnter={() => setHoveredRating(value)}
                            onMouseLeave={() => setHoveredRating(0)}
                            role="radio"
                            aria-checked={rating === value}
                            aria-label={`${value} star${value > 1 ? 's' : ''}`}
                            className="rounded-lg p-1 focus-visible:outline-brand-500"
                          >
                            <Star
                              className={`h-7 w-7 transition-colors ${
                                filled
                                  ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                                  : 'text-[var(--color-ink-muted)]/50'
                              }`}
                              aria-hidden="true"
                            />
                          </motion.button>
                        );
                      })}
                    </div>
                    <span className="ml-2 text-xs font-medium text-[var(--color-ink-soft)]">
                      {activeStar > 0 ? RATING_LABELS[activeStar] : 'Tap a star'}
                    </span>
                  </div>
                </div>

                {/* Category + Score Pill */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fb-category"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                    >
                      Category
                    </label>
                    <select
                      id="fb-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CategoryId | 'general')}
                      className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm font-medium outline-none focus:border-brand-500"
                    >
                      <option value="relational">Relational</option>
                      <option value="technical">Technical</option>
                      <option value="mathematical">Mathematical</option>
                      <option value="general">General Feedback</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="fb-name"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                    >
                      Name (optional)
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      maxLength={80}
                      className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none placeholder:text-[var(--color-ink-muted)]/60 focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="fb-email"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                  >
                    Email (optional)
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    maxLength={120}
                    className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none placeholder:text-[var(--color-ink-muted)]/60 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fb-comments"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]"
                  >
                    Comments
                  </label>
                  <textarea
                    id="fb-comments"
                    rows={3}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="What stood out? Any topic or question you'd love to see next?"
                    maxLength={1000}
                    className="w-full resize-none rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm outline-none placeholder:text-[var(--color-ink-muted)]/60 focus:border-brand-500"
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

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full bg-[var(--color-surface-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-soft)] transition hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    Maybe later
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Send Feedback</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
