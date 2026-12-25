import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, Sparkles, Trophy } from 'lucide-react';
import { SceneCanvas } from '@/three/SceneCanvas';
import { GlassCard } from '@/components/GlassCard';
import { GlassCategoryIcon } from '@/components/GlassCategoryIcon';
import { MINDVERSE_CATEGORY_DISPLAY } from '@/utils/mindverseDisplay';
import { useTilt } from '@/hooks/useTilt';
import { useQuizStore } from '@/store/useQuizStore';
import type { CategoryMeta } from '@/types';

function HeroCategoryCard({
  category,
  onHover,
  onLeave,
  onSelect,
  index,
}: {
  category: CategoryMeta;
  onHover: () => void;
  onLeave: () => void;
  onSelect: () => void;
  index: number;
}) {
  const { style, onMouseMove, onMouseLeave } = useTilt(7);
  const display = MINDVERSE_CATEGORY_DISPLAY[category.id];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.34 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <div
        style={style}
        onMouseMove={onMouseMove}
        onMouseLeave={() => {
          onMouseLeave();
          onLeave();
        }}
        onMouseEnter={onHover}
        className="h-full"
      >
        <GlassCard
          variant="translucent"
          className={`group flex h-full cursor-pointer flex-col rounded-[22px] border border-white/25 bg-white/[0.11] p-4 text-white shadow-[0_18px_46px_rgba(23,24,44,0.24)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.17] hover:shadow-[0_24px_60px_rgba(23,24,44,0.34)] ${display.borderGlow}`}
          onClick={onSelect}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect();
            }
          }}
          aria-label={`Start ${display.title} quiz`}
        >
          {/* Subtle category accent glow along top edge */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: display.accentGlow }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full flex-col">
            <GlassCategoryIcon category={category.id} />

            <h2 className="mt-3.5 font-display text-[15px] font-semibold leading-snug tracking-tight text-white">
              {display.title}
            </h2>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-[#e0e6ff]/80">
              {display.shortDesc}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px] font-medium text-[#eef2ff]/95">
              <span>{category.questionCount} challenges</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </div>
        </GlassCard>
      </div>
    </motion.div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const theme = useQuizStore((s) => s.theme);
  const ambientCategory = useQuizStore((s) => s.ambientCategory);
  const history = useQuizStore((s) => s.history);
  const categories = useQuizStore((s) => s.catalogCategories);
  const startQuiz = useQuizStore((s) => s.startQuiz);
  const setAmbientCategory = useQuizStore((s) => s.setAmbientCategory);

  useEffect(() => {
    return () => setAmbientCategory(null);
  }, [setAmbientCategory]);

  const handleQuickStart = (id: CategoryMeta['id']) => {
    startQuiz(id);
    navigate('/quiz');
  };

  return (
    <div className="relative flex w-full flex-1 flex-col overflow-hidden">
      {/* Full-bleed Mindverse Floating Glass Cube 3D Scene */}
      <div className="absolute inset-0">
        <SceneCanvas
          activeCategory={ambientCategory}
          reaction="idle"
          theme={theme}
          variant="hero"
          className="h-full w-full"
        />
        {/* Gentle left-side vignette for effortless headline readability */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#17182c]/70 via-[#1e2454]/30 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#17182c]/45 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Top minimal chrome */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-6 pt-5 sm:px-10 sm:pt-7">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.12] px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xl"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#b9c9ff]" aria-hidden="true" />
          <span>Interactive 3D Intelligence Studio</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            to="/history"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.12] px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xl transition hover:bg-white/[0.2]"
          >
            <Trophy className="h-3.5 w-3.5 text-[#b9c9ff]" aria-hidden="true" />
            <span>
              {history.length} Attempt{history.length === 1 ? '' : 's'} Saved
            </span>
          </Link>
        </motion.div>
      </div>

      {/* Main Hero Content + Category Cards */}
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-8 px-6 pb-8 pt-10 sm:px-10 sm:pb-9 lg:flex-row lg:items-end lg:gap-10">
        <div className="max-w-xl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#b9c9ff]/30 bg-white/[0.14] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#eef2ff] backdrop-blur-xl"
          >
            <Layers className="h-3 w-3 text-[#b9c9ff]" aria-hidden="true" />
            <span>30 CURATED CHALLENGES</span>
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[58px]"
          >
            <span className="block">Enter the</span>
            <span className="text-mindverse-gradient block font-semibold italic leading-[1.08] sm:text-[1.12em]">
              Mindverse.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-md text-[15px] leading-relaxed text-white/90 sm:text-base"
          >
            Where intelligence meets curiosity. Explore immersive challenges, sharpen your
            thinking, and discover a smarter way to learn.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => handleQuickStart('technical')}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#17182c] shadow-[0_14px_38px_rgba(23,24,44,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#eef2ff] hover:shadow-[0_18px_46px_rgba(23,24,44,0.38)]"
            >
              <span>Start Exploring</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <Link
              to="/categories"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-white/[0.12] px-6 py-3 text-sm font-medium text-white backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/[0.2]"
            >
              <span>Discover Categories</span>
            </Link>
          </motion.div>
        </div>

        {/* Three Redesigned Frosted Glass Intelligence Cards */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:max-w-[590px]">
          {categories.map((cat, idx) => (
            <HeroCategoryCard
              key={cat.id}
              category={cat}
              index={idx}
              onHover={() => setAmbientCategory(cat.id)}
              onLeave={() => setAmbientCategory(null)}
              onSelect={() => handleQuickStart(cat.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
