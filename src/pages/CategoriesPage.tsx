import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Sparkles, Trophy } from 'lucide-react';
import { CategoryMiniCanvas } from '@/three/CategoryMiniCanvas';
import { GlassCard } from '@/components/GlassCard';
import { GlassCategoryIcon } from '@/components/GlassCategoryIcon';
import { MINDVERSE_CATEGORY_DISPLAY } from '@/utils/mindverseDisplay';
import { useTilt } from '@/hooks/useTilt';
import { useQuizStore } from '@/store/useQuizStore';
import type { CategoryMeta, QuizResult } from '@/types';

const TIMER_OPTIONS = [
  { label: '15s', value: 15, enabled: true },
  { label: '30s', value: 30, enabled: true },
  { label: '45s', value: 45, enabled: true },
  { label: 'Off', value: 30, enabled: false },
] as const;

function TiltCategoryCard({
  category,
  best,
  onSelect,
  index,
}: {
  category: CategoryMeta;
  best: QuizResult | null;
  onSelect: () => void;
  index: number;
}) {
  const { style, onMouseMove, onMouseLeave } = useTilt(8);
  const display = MINDVERSE_CATEGORY_DISPLAY[category.id];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <div
        style={style}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className="h-full"
      >
        <GlassCard
          variant="strong"
          className={`group flex h-full cursor-pointer flex-col p-4 transition-all duration-300 hover:shadow-glass-lg ${display.borderGlow}`}
          onClick={onSelect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect();
            }
          }}
          aria-label={`Select ${display.title} quiz category`}
        >
          {/* 3D Preview Window */}
          <div className="relative overflow-hidden rounded-2xl">
            <CategoryMiniCanvas category={category} />
            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#17182c]/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              <span>{category.questionCount} challenges</span>
            </div>
            {best && (
              <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#17182c]/65 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                <Trophy className="h-3 w-3" aria-hidden="true" />
                <span>Best {best.percentage}%</span>
              </div>
            )}
          </div>

          {/* Card Copy */}
          <div className="mt-4 flex flex-1 flex-col text-[var(--color-ink)]">
            <div className="flex items-center gap-3">
              <GlassCategoryIcon category={category.id} />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-500">
                  {category.shortLabel}
                </span>
                <h2 className="font-display text-lg font-bold tracking-tight">{display.title}</h2>
              </div>
            </div>

            <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--color-ink-soft)]">
              {display.shortDesc}. {category.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {category.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full bg-[var(--color-surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)]"
                >
                  {topic}
                </span>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--color-surface-border)] pt-4">
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                Shuffled every run
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-glow transition group-hover:bg-brand-600">
                <span>Start</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </GlassCard>
      </div>
    </motion.div>
  );
}

export function CategoriesPage() {
  const navigate = useNavigate();
  const startQuiz = useQuizStore((s) => s.startQuiz);
  const categories = useQuizStore((s) => s.catalogCategories);
  const history = useQuizStore((s) => s.history);
  const timerEnabled = useQuizStore((s) => s.timerEnabled);
  const timerSeconds = useQuizStore((s) => s.timerSeconds);
  const setTimerEnabled = useQuizStore((s) => s.setTimerEnabled);
  const setTimerSeconds = useQuizStore((s) => s.setTimerSeconds);

  const handleSelect = (id: CategoryMeta['id']) => {
    startQuiz(id);
    navigate('/quiz');
  };

  return (
    <div className="relative flex w-full flex-1 flex-col gap-5 bg-[var(--color-surface)] p-5 sm:p-8">
      {/* Header Bento Strip */}
      <div className="flex flex-col justify-between gap-4 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700 dark:bg-brand-400/20 dark:text-brand-200">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Mindverse Tracks</span>
          </div>
          <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            Discover <span className="italic font-medium text-brand-400">intelligences</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            Every track delivers 10 curated challenges with instant 3D feedback and explanations.
          </p>
        </div>

        {/* Timer Configurator */}
        <div className="flex flex-col gap-1.5 sm:items-end">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Per-question Timer</span>
          </span>
          <div className="inline-flex rounded-full border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] p-1">
            {TIMER_OPTIONS.map((opt) => {
              const active = opt.enabled
                ? timerEnabled && timerSeconds === opt.value
                : !timerEnabled;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setTimerEnabled(opt.enabled);
                    if (opt.enabled) setTimerSeconds(opt.value);
                  }}
                  aria-pressed={active}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Three 3D Tilt Cards */}
      <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-3">
        {categories.map((category, idx) => {
          const matches = history.filter((item) => item.category === category.id);
          const best =
            matches.length > 0
              ? matches.reduce((top, curr) =>
                  curr.percentage > top.percentage ||
                  (curr.percentage === top.percentage && curr.timeTakenSec < top.timeTakenSec)
                    ? curr
                    : top,
                )
              : null;
          return (
            <TiltCategoryCard
              key={category.id}
              category={category}
              best={best}
              index={idx}
              onSelect={() => handleSelect(category.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
