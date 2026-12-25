import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageSquareHeart,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';
import { getCategoryMeta } from '@/data/categories';
import { SceneCanvas } from '@/three/SceneCanvas';
import { GlassCard } from '@/components/GlassCard';
import { MathText } from '@/components/MathText';
import { formatDuration } from '@/utils/shuffle';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function useCountUp(target: number, durationMs = 1100): number {
  const [value, setValue] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    const start = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reducedMotion]);

  return value;
}

export function ResultPage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const latestResult = useQuizStore((s) => s.latestResult);
  const history = useQuizStore((s) => s.history);
  const user = useQuizStore((s) => s.user);
  const syncError = useQuizStore((s) => s.syncError);
  const theme = useQuizStore((s) => s.theme);
  const startQuiz = useQuizStore((s) => s.startQuiz);
  const openFeedbackModal = useQuizStore((s) => s.openFeedbackModal);
  const feedbackPromptedForResultId = useQuizStore((s) => s.feedbackPromptedForResultId);
  const markFeedbackPrompted = useQuizStore((s) => s.markFeedbackPrompted);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [showReview, setShowReview] = useState(true);

  const animatedScore = useCountUp(latestResult?.score ?? 0, 950);
  const animatedPct = useCountUp(latestResult?.percentage ?? 0, 1200);

  // Confetti burst & auto-open feedback modal once per completed attempt
  useEffect(() => {
    if (!latestResult) return;

    if (!reducedMotion && latestResult.percentage >= 50) {
      void confetti({
        particleCount: latestResult.percentage >= 80 ? 110 : 60,
        spread: 75,
        origin: { y: 0.58 },
        colors: ['#4882FF', '#9170F8', '#34D399', '#F472B6', '#FFFFFF'],
      });
    }

    if (feedbackPromptedForResultId === latestResult.id) return;

    const timer = window.setTimeout(() => {
      markFeedbackPrompted(latestResult.id);
      openFeedbackModal(latestResult.category);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [
    latestResult,
    reducedMotion,
    openFeedbackModal,
    feedbackPromptedForResultId,
    markFeedbackPrompted,
  ]);

  if (!latestResult) {
    return (
      <div className="flex w-full flex-1 flex-col items-center justify-center bg-[var(--color-surface)] p-8 text-center">
        <div className="max-w-md rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-8">
          <Trophy className="mx-auto h-10 w-10 text-brand-500" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-ink)]">No results yet</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
            Complete a quiz session to unlock your animated performance summary and breakdown.
          </p>
          <Link
            to="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600"
          >
            <span>Start a Quiz</span>
          </Link>
        </div>
      </div>
    );
  }

  const meta = getCategoryMeta(latestResult.category);
  const categoryAttempts = history.filter((item) => item.category === latestResult.category);
  const bestForCategory =
    categoryAttempts.length > 0
      ? categoryAttempts.reduce((top, curr) =>
          curr.percentage > top.percentage ||
          (curr.percentage === top.percentage && curr.timeTakenSec < top.timeTakenSec)
            ? curr
            : top,
        )
      : latestResult;

  const handleRetake = () => {
    startQuiz(latestResult.category);
    navigate('/quiz');
  };

  const levelColor =
    latestResult.performanceLabel === 'Expert'
      ? 'text-emerald-200'
      : latestResult.performanceLabel === 'Intermediate'
        ? 'text-amber-200'
        : 'text-sky-100';

  return (
    <div className="flex w-full flex-1 flex-col bg-[var(--color-surface)]">
      {/* Hero Result Banner */}
      <section className="relative overflow-hidden px-6 py-7 text-white sm:px-10 sm:py-9">
        <div className="absolute inset-0">
          <SceneCanvas
            activeCategory={latestResult.category}
            reaction="celebrate"
            theme={theme}
            variant="celebrate"
            className="h-full w-full"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#2a2f8f]/55 via-transparent to-[#1d1c58]/60"
            aria-hidden="true"
          />
        </div>

        {/* Top pills */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-white/95">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Your Result</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {syncError
                ? 'Saved locally (cloud sync failed)'
                : user
                  ? 'Synced to Supabase'
                  : 'Saved to local history'}
            </span>
          </div>
        </div>

        {/* Main split content */}
        <div className="relative z-10 mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          {/* Left headline + score + 3 quick action cards */}
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-white/20 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              {meta.name} · {meta.shortLabel}
            </span>

            <h1 className="mt-4 text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-[58px]">
              Your score
              <br />
              <span className="italic font-medium text-[#dce7ff]">is ready</span>
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-4">
              <span className="text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl">
                {animatedScore}
                <span className="text-3xl font-semibold text-white/75">
                  /{latestResult.total}
                </span>
              </span>
              <span className="rounded-full bg-white/20 px-4 py-1.5 text-xl font-bold tabular-nums backdrop-blur-md">
                {animatedPct}%
              </span>
            </div>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
              {latestResult.performanceLabel === 'Expert'
                ? 'Outstanding mastery! You navigated complex questions with speed and accuracy.'
                : latestResult.performanceLabel === 'Intermediate'
                  ? 'Strong foundation! Review the explanations below to push straight into Expert territory.'
                  : 'Great start! Every attempt builds sharper intuition—explore the breakdown and retake anytime.'}
            </p>

            {/* 3 Quick Action Glass Cards matching bottom-left reference thumbnails */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <GlassCard
                variant="translucent"
                className="cursor-pointer p-4 text-white transition hover:-translate-y-1"
                onClick={handleRetake}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleRetake();
                }}
              >
                <RotateCcw className="mb-3 h-5 w-5 text-white/90" aria-hidden="true" />
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-sm font-bold">Retake Quiz</p>
                    <p className="text-[11px] text-white/75">Fresh shuffle</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/80" aria-hidden="true" />
                </div>
              </GlassCard>

              <GlassCard
                variant="translucent"
                className="cursor-pointer p-4 text-white transition hover:-translate-y-1"
                onClick={() => navigate('/categories')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') navigate('/categories');
                }}
              >
                <Sparkles className="mb-3 h-5 w-5 text-white/90" aria-hidden="true" />
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-sm font-bold">Try Another</p>
                    <p className="text-[11px] text-white/75">Switch track</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/80" aria-hidden="true" />
                </div>
              </GlassCard>

              <GlassCard
                variant="translucent"
                className="cursor-pointer p-4 text-white transition hover:-translate-y-1"
                onClick={() => openFeedbackModal(latestResult.category)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openFeedbackModal(latestResult.category);
                }}
              >
                <MessageSquareHeart className="mb-3 h-5 w-5 text-white/90" aria-hidden="true" />
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-sm font-bold">Give Feedback</p>
                    <p className="text-[11px] text-white/75">Rate this quiz</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/80" aria-hidden="true" />
                </div>
              </GlassCard>
            </div>
          </div>

          {/* Right stack of 4 frosted liquid-glass summary cards matching reference */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <GlassCard variant="translucent" className="p-4 text-white">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Performance Level
                  </p>
                  <p className={`text-xl font-bold ${levelColor}`}>
                    {latestResult.performanceLabel}
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="translucent" className="p-4 text-white">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Accuracy
                  </p>
                  <p className="text-xl font-bold tabular-nums">
                    {latestResult.score} correct · {latestResult.total - latestResult.score} wrong
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="translucent" className="p-4 text-white">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Time Taken
                  </p>
                  <p className="text-xl font-bold tabular-nums">
                    {formatDuration(latestResult.timeTakenSec)}
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="translucent" className="p-4 text-white">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Trophy className="h-5 w-5 text-amber-200" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Best in {meta.name}
                  </p>
                  <p className="text-xl font-bold tabular-nums">
                    {bestForCategory ? `${bestForCategory.percentage}%` : `${latestResult.percentage}%`}
                  </p>
                </div>
              </div>
            </GlassCard>

            <button
              type="button"
              onClick={() => {
                setShowReview(true);
                reviewRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-[#0a0e1a] shadow-[0_14px_34px_rgba(8,14,44,0.28)] transition hover:bg-[#eef3ff]"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Review Answer Breakdown</span>
            </button>
          </div>
        </div>
      </section>

      {/* Answer Breakdown Section */}
      <section
        ref={reviewRef}
        className="w-full bg-[var(--color-surface-card)] px-5 py-6 sm:px-10"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--color-ink)] sm:text-2xl">
              Answer Breakdown
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)] sm:text-sm">
              Compare your selection against the correct answer and read each explanation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-subtle)] px-4 py-2 text-xs font-semibold text-[var(--color-ink-soft)]"
          >
            <span>{showReview ? 'Collapse' : 'Expand'}</span>
            {showReview ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {showReview && (
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {latestResult.answers.map((ans, idx) => (
              <motion.article
                key={ans.questionId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`rounded-2xl border p-4 ${
                  ans.isCorrect
                    ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                    : 'border-rose-500/30 bg-rose-500/[0.06]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Q{idx + 1} · {ans.timeSpentSec}s
                  </span>
                  {ans.isCorrect ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {ans.timedOut ? 'Timed Out' : ans.selectedIndex === null ? 'Skipped' : 'Wrong'}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-sm font-bold leading-snug text-[var(--color-ink)]">
                  <MathText text={ans.questionText} />
                </h3>

                <div className="mt-3 space-y-1 text-xs">
                  {ans.selectedIndex !== null && !ans.isCorrect && (
                    <p className="text-rose-700 dark:text-rose-300">
                      <strong>Your answer:</strong>{' '}
                      <MathText text={ans.options[ans.selectedIndex] ?? ''} />
                    </p>
                  )}
                  <p className="text-emerald-700 dark:text-emerald-300">
                    <strong>Correct answer:</strong>{' '}
                    <MathText text={ans.options[ans.correctIndex] ?? ''} />
                  </p>
                </div>

                <p className="mt-2.5 border-t border-[var(--color-surface-border)] pt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  <MathText text={ans.explanation} />
                </p>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
