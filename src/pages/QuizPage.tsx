import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Flame,
  HeartHandshake,
  HelpCircle,
  Sigma,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';
import { getCategoryMeta } from '@/data/categories';
import { SceneCanvas } from '@/three/SceneCanvas';
import { GlassCard } from '@/components/GlassCard';
import { MathText } from '@/components/MathText';
import { CountdownRing } from '@/components/CountdownRing';
import { useCountdown } from '@/hooks/useCountdown';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CATEGORY_ICONS = {
  relational: HeartHandshake,
  technical: Cpu,
  mathematical: Sigma,
} as const;

export function QuizPage() {
  const navigate = useNavigate();

  const theme = useQuizStore((s) => s.theme);
  const activeCategory = useQuizStore((s) => s.activeCategory);
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const answers = useQuizStore((s) => s.answers);
  const reaction = useQuizStore((s) => s.reaction);
  const timerEnabled = useQuizStore((s) => s.timerEnabled);
  const timerSeconds = useQuizStore((s) => s.timerSeconds);

  const submitAnswer = useQuizStore((s) => s.submitAnswer);
  const goToNextQuestion = useQuizStore((s) => s.goToNextQuestion);
  const goToPreviousQuestion = useQuizStore((s) => s.goToPreviousQuestion);
  const finishQuiz = useQuizStore((s) => s.finishQuiz);

  const [remaining, setRemaining] = useState(timerSeconds);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isLocked = Boolean(currentAnswer);
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleTimerExpire = useCallback(() => {
    if (currentQuestion && !answers[currentQuestion.id]) {
      submitAnswer(currentQuestion.id, null, true);
    }
  }, [currentQuestion, answers, submitAnswer]);

  useCountdown({
    seconds: timerSeconds,
    running: Boolean(currentQuestion) && timerEnabled && !isLocked,
    resetKey: currentQuestion?.id ?? 'none',
    onExpire: handleTimerExpire,
    onTick: setRemaining,
  });

  useEffect(() => {
    setRemaining(timerSeconds);
  }, [currentQuestion?.id, timerSeconds]);

  const handleFinish = useCallback(() => {
    const result = finishQuiz();
    if (result) {
      navigate('/result');
    }
  }, [finishQuiz, navigate]);

  // Keyboard shortcuts: A-D / 1-4 to pick an option, ArrowRight / Enter to advance
  useEffect(() => {
    if (!currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const key = e.key.toLowerCase();
      if (!isLocked) {
        const idxMap: Record<string, number> = {
          a: 0,
          '1': 0,
          b: 1,
          '2': 1,
          c: 2,
          '3': 2,
          d: 3,
          '4': 3,
        };
        const mapped = idxMap[key];
        if (mapped !== undefined) {
          e.preventDefault();
          submitAnswer(currentQuestion.id, mapped, false);
        }
      } else if (key === 'enter' || key === 'arrowright') {
        e.preventDefault();
        if (isLastQuestion) {
          handleFinish();
        } else {
          goToNextQuestion();
        }
      }

      if (key === 'arrowleft' && currentIndex > 0) {
        e.preventDefault();
        goToPreviousQuestion();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    isLocked,
    isLastQuestion,
    currentIndex,
    submitAnswer,
    goToNextQuestion,
    goToPreviousQuestion,
    handleFinish,
  ]);

  if (!activeCategory || questions.length === 0 || !currentQuestion) {
    return (
      <div className="flex w-full flex-1 flex-col items-center justify-center bg-[var(--color-surface)] p-8 text-center">
        <div className="max-w-md rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-8 shadow-sm">
          <HelpCircle className="mx-auto h-10 w-10 text-brand-500" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-ink)]">No active quiz session</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
            Choose a category to launch a fresh shuffled set of 10 interactive 3D questions.
          </p>
          <Link
            to="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600"
          >
            <span>Browse Categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const meta = getCategoryMeta(activeCategory);
  const CategoryIcon = CATEGORY_ICONS[activeCategory];

  const answeredList = Object.values(answers);
  const scoreSoFar = answeredList.filter((a) => a.isCorrect).length;
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  // Current streak
  let streak = 0;
  for (let i = currentIndex; i >= 0; i -= 1) {
    const q = questions[i];
    if (!q) continue;
    const ans = answers[q.id];
    if (!ans) continue;
    if (ans.isCorrect) streak += 1;
    else break;
  }

  const feedbackBorderClass = isLocked
    ? currentAnswer?.isCorrect
      ? 'ring-2 ring-emerald-400/70 shadow-glow-success'
      : 'ring-2 ring-rose-400/70 shadow-glow-error'
    : '';

  return (
    <div className="grid w-full flex-1 grid-cols-1 gap-3 bg-[var(--color-surface)] p-3 sm:gap-4 sm:p-4 lg:grid-cols-12">
      {/* LEFT COLUMN: Bento Quiz Layout */}
      <div className="flex flex-col gap-3 lg:col-span-7">
        {/* Top 3 Mini Bento Cards */}
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 rounded-[22px] border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-4 sm:col-span-5 sm:px-5 sm:py-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
              {meta.name} Quiz
            </span>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-[var(--color-ink)]">
              Sharpen your <span className="italic font-medium text-brand-500">insight</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              Keys 1–4 or A–D to answer quickly.
            </p>
          </div>

          <div className="col-span-5 rounded-[22px] border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-4 sm:col-span-3 sm:px-5 sm:py-4">
            <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">Question</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-brand-500 tabular-nums leading-none">
              {String(currentIndex + 1).padStart(2, '0')}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--color-ink-muted)]">
              of {questions.length}
            </p>
          </div>

          <div className="col-span-7 rounded-[22px] border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-4 sm:col-span-4 sm:px-5 sm:py-4">
            <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">Type</p>
            <p className="mt-1.5 text-lg font-bold leading-tight text-brand-500 sm:text-xl">
              {meta.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--color-ink-muted)]">{meta.shortLabel}</p>
          </div>
        </div>

        {/* Main Question Card */}
        <div
          className={`relative flex flex-1 flex-col overflow-hidden rounded-[22px] border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 transition-shadow duration-300 sm:p-6 ${feedbackBorderClass}`}
        >
          {/* Top-right soft ambient icon watermark matching reference bullseye */}
          <div
            className="pointer-events-none absolute -right-8 -top-8 opacity-[0.06] text-brand-500"
            aria-hidden="true"
          >
            <CategoryIcon className="h-48 w-48" />
          </div>

          {/* Progress Bar */}
          <div className="relative z-10 mb-5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              <span>
                {currentQuestion.topic ?? meta.name}
                {currentQuestion.difficulty ? ` · ${currentQuestion.difficulty}` : ''}
              </span>
              <span>
                {currentIndex + 1}/{questions.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#4882FF] to-[#8C72F8]"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Animated Question + 2x2 Options */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-1 flex-col"
            >
              <h1 className="text-xl font-bold leading-snug tracking-tight text-[var(--color-ink)] sm:text-2xl lg:text-[26px]">
                <MathText text={currentQuestion.question} />
              </h1>
              <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
                Select the best option below. Answers lock once submitted.
              </p>

              {/* 2x2 Options Grid */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentQuestion.options.map((optText, idx) => {
                  const letter = OPTION_LETTERS[idx] ?? 'A';
                  const isSelected = currentAnswer?.selectedIndex === idx;
                  const isCorrectOption = idx === currentQuestion.correctIndex;

                  let cardClasses =
                    'border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)]/65 hover:border-brand-400 hover:bg-brand-50/70 dark:hover:bg-brand-500/15';
                  let badgeClasses =
                    'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200';
                  let indicator = (
                    <span className="h-5 w-5 rounded-full border border-[var(--color-surface-border)]" />
                  );

                  if (isLocked) {
                    if (isCorrectOption) {
                      cardClasses =
                        'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
                      badgeClasses = 'bg-emerald-500 text-white';
                      indicator = (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" />
                      );
                    } else if (isSelected && !isCorrectOption) {
                      cardClasses =
                        'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100';
                      badgeClasses = 'bg-rose-500 text-white';
                      indicator = (
                        <XCircle className="h-5 w-5 text-rose-500" aria-hidden="true" />
                      );
                    } else {
                      cardClasses =
                        'border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)]/35 opacity-60';
                    }
                  }

                  return (
                    <motion.button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      disabled={isLocked}
                      whileHover={isLocked ? undefined : { y: -2 }}
                      whileTap={isLocked ? undefined : { scale: 0.99 }}
                      onClick={() => submitAnswer(currentQuestion.id, idx, false)}
                      className={`flex min-h-[82px] flex-col justify-between rounded-[18px] border p-3.5 text-left transition-all ${cardClasses}`}
                      aria-label={`Option ${letter}: ${optText}`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${badgeClasses}`}
                        >
                          {letter}
                        </span>
                        {indicator}
                      </div>
                      <span className="mt-3 text-sm font-semibold leading-snug text-[var(--color-ink)]">
                        <MathText text={optText} />
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Instant Explanation Reveal */}
              <AnimatePresence>
                {isLocked && currentAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mt-4 rounded-2xl border p-4 text-sm ${
                      currentAnswer.isCorrect
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                        : 'border-rose-500/35 bg-rose-500/10 text-rose-900 dark:text-rose-100'
                    }`}
                  >
                    <p className="font-bold">
                      {currentAnswer.timedOut
                        ? 'Time expired — answer locked!'
                        : currentAnswer.isCorrect
                          ? 'Spot on! Great reasoning.'
                          : 'Not quite — here’s the insight:'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90 sm:text-sm">
                      <MathText text={currentAnswer.explanation} />
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Controls matching Pulse Back / Next pills */}
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-surface-border)] pt-3.5">
            <Link
              to="/categories"
              className="text-xs font-semibold text-[var(--color-ink-muted)] transition hover:text-[var(--color-ink)] sm:text-sm"
            >
              Exit quiz
            </Link>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={goToPreviousQuestion}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-5 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-200 disabled:opacity-45 dark:bg-brand-500/15 dark:text-brand-200"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white shadow-glow transition hover:bg-brand-600"
                >
                  <span>See Results</span>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={goToNextQuestion}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white shadow-glow transition hover:bg-brand-600"
                >
                  <span>{isLocked ? 'Next' : 'Skip'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Live Reactive 3D Scene Panel with Floating Glass Insight Cards */}
      <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[22px] lg:col-span-5 lg:min-h-[540px]">
        <div className="absolute inset-0">
          <SceneCanvas
            activeCategory={activeCategory}
            reaction={reaction}
            theme={theme}
            variant="ambient"
            className="h-full w-full"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1133]/65 via-transparent to-[#0b1133]/25"
            aria-hidden="true"
          />
        </div>

        {/* Top badge */}
        <div className="relative z-10 flex items-center justify-between p-5 sm:p-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md border border-white/25">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>3D mood: {meta.name}</span>
          </span>

          {timerEnabled && (
            <CountdownRing
              remaining={remaining}
              total={timerSeconds}
              size={54}
            />
          )}
        </div>

        {/* Mid Editorial Copy + Bottom 3 Glass Metric Cards */}
        <div className="relative z-10 flex flex-col gap-3 p-4 sm:p-5">
          <div className="rounded-2xl border border-white/15 bg-[#0b1236]/30 p-3.5 backdrop-blur-md">
            <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              Live Session
            </span>
            <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-[30px]">
              Stay curious. <span className="italic font-medium text-[#dce7ff]">Think clear.</span>
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-white/90 sm:text-[13px]">
              The 3D environment reacts immediately to every locked answer with color shifts and
              particle bursts.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
          <GlassCard variant="translucent" className="p-3.5 text-white">
            <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <p className="text-[10px] uppercase tracking-wider text-white/70">Score</p>
            <p className="mt-0.5 text-lg font-bold tabular-nums">
              {scoreSoFar}/{answeredList.length || 0}
            </p>
          </GlassCard>

          <GlassCard variant="translucent" className="p-3.5 text-white">
            <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <p className="text-[10px] uppercase tracking-wider text-white/70">Streak</p>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{streak}x</p>
          </GlassCard>

          <GlassCard variant="translucent" className="p-3.5 text-white">
            <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <p className="text-[10px] uppercase tracking-wider text-white/70">Progress</p>
            <p className="mt-0.5 text-lg font-bold tabular-nums">{progressPct}%</p>
          </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
