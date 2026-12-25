import { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LayoutShell } from '@/components/LayoutShell';
import { useQuizStore } from '@/store/useQuizStore';

// Lazy-load pages so initial bundle and 3D assets stay fast
const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const CategoriesPage = lazy(() =>
  import('@/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const QuizPage = lazy(() =>
  import('@/pages/QuizPage').then((m) => ({ default: m.QuizPage })),
);
const ResultPage = lazy(() =>
  import('@/pages/ResultPage').then((m) => ({ default: m.ResultPage })),
);
const HistoryPage = lazy(() =>
  import('@/pages/HistoryPage').then((m) => ({ default: m.HistoryPage })),
);
const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);

function RouteLoader() {
  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--color-surface)] p-10">
      <div className="flex items-center gap-3 rounded-full bg-[var(--color-surface-card)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] shadow-sm">
        <span className="h-2.5 w-2.5 rounded-full bg-brand-500 animate-ping" aria-hidden="true" />
        <span>Loading QuizVerse…</span>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const initBackend = useQuizStore((s) => s.initBackend);

  useEffect(() => {
    return initBackend();
  }, [initBackend]);

  return (
    <LayoutShell>
      <Suspense fallback={<RouteLoader />}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col"
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/result" element={<ResultPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </LayoutShell>
  );
}
