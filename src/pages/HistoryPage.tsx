import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Clock,
  Cloud,
  Cpu,
  Globe,
  HeartHandshake,
  Loader2,
  Sigma,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';
import { getCategoryMeta } from '@/data/categories';
import { formatDuration, formatShortDate } from '@/utils/shuffle';
import { fetchLeaderboard } from '@/utils/supabaseStorage';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { CategoryId, LeaderboardEntry } from '@/types';

const ICONS = {
  relational: HeartHandshake,
  technical: Cpu,
  mathematical: Sigma,
} as const;

export function HistoryPage() {
  const history = useQuizStore((s) => s.history);
  const categories = useQuizStore((s) => s.catalogCategories);
  const historyLoading = useQuizStore((s) => s.historyLoading);
  const historyError = useQuizStore((s) => s.historyError);
  const user = useQuizStore((s) => s.user);
  const openAuthModal = useQuizStore((s) => s.openAuthModal);
  const clearHistory = useQuizStore((s) => s.clearHistory);

  const [view, setView] = useState<'history' | 'leaderboard'>('history');
  const [filter, setFilter] = useState<'all' | CategoryId>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);

  useEffect(() => {
    if (view !== 'leaderboard' || !isSupabaseConfigured) return;
    let active = true;
    setLbLoading(true);
    setLbError(null);
    fetchLeaderboard(filter === 'all' ? null : filter, 25)
      .then((rows) => {
        if (!active) return;
        setLeaderboard(rows);
        setLbLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLbError(err instanceof Error ? err.message : 'Failed to load leaderboard.');
        setLbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [view, filter]);

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter((item) => item.category === filter);
  }, [history, filter]);

  const bestByCategory = useMemo(() => {
    return categories.map((cat) => {
      const attempts = history.filter((h) => h.category === cat.id);
      const best =
        attempts.length > 0
          ? attempts.reduce((acc, cur) => (cur.percentage > acc.percentage ? cur : acc))
          : null;
      return {
        category: cat,
        attempts: attempts.length,
        best,
      };
    });
  }, [history, categories]);

  const chartData = useMemo(() => {
    return [...filtered]
      .slice(0, 12)
      .reverse()
      .map((item, idx) => ({
        name: `#${idx + 1} ${getCategoryMeta(item.category).name.slice(0, 4)}`,
        score: item.percentage,
        category: getCategoryMeta(item.category).name,
      }));
  }, [filtered]);

  return (
    <div className="flex w-full flex-1 flex-col gap-5 bg-[var(--color-surface)] p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
            {view === 'leaderboard' ? (
              <Globe className="h-3 w-3" aria-hidden="true" />
            ) : (
              <BarChart3 className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{view === 'leaderboard' ? 'Global Rankings' : 'Progress & Leaderboard'}</span>
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {view === 'leaderboard' ? (
              <>
                Top <span className="italic font-medium text-brand-500">learners</span>
              </>
            ) : (
              <>
                Your quiz <span className="italic font-medium text-brand-500">history</span>
              </>
            )}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-ink-soft)]">
            {user ? (
              <>
                <Cloud className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <span>Synced securely with your Supabase account.</span>
              </>
            ) : (
              <span>
                Guest results are stored locally.{' '}
                {isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="font-semibold text-brand-500 underline underline-offset-2 hover:text-brand-600"
                  >
                    Sign in to sync
                  </button>
                )}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* History / Leaderboard switch */}
          <div className="inline-flex rounded-full border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] p-1">
            <button
              type="button"
              onClick={() => setView('history')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                view === 'history'
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
              }`}
            >
              My History
            </button>
            <button
              type="button"
              onClick={() => setView('leaderboard')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                view === 'leaderboard'
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
              }`}
            >
              Leaderboard
            </button>
          </div>

          {view === 'history' && history.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      void clearHistory();
                      setConfirmClear(false);
                    }}
                    className="rounded-full bg-rose-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-600"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-full bg-[var(--color-surface-subtle)] px-4 py-2 text-xs font-semibold text-[var(--color-ink-soft)]"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category Filter Pills (shared between views) */}
      {view === 'leaderboard' && (
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'relational', 'technical', 'mathematical'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-brand-500 text-white'
                  : 'border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {view === 'leaderboard' ? (
        <div className="rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5">
          {!isSupabaseConfigured ? (
            <p className="py-10 text-center text-sm text-[var(--color-ink-soft)]">
              Connect Supabase in <code>.env</code> to enable the live global leaderboard.
            </p>
          ) : lbLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--color-ink-soft)]">
              <Loader2 className="h-4 w-4 animate-spin text-brand-500" aria-hidden="true" />
              <span>Loading rankings…</span>
            </div>
          ) : lbError ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300"
            >
              {lbError}
            </p>
          ) : leaderboard.length === 0 ? (
            <div className="py-12 text-center">
              <Trophy className="mx-auto h-10 w-10 text-amber-400/75" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-[var(--color-ink)]">No ranked scores yet</h2>
              <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
                Sign in and complete a quiz to claim the #1 spot on the leaderboard.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-surface-border)] text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    <th className="pb-2.5 font-semibold">Rank</th>
                    <th className="pb-2.5 font-semibold">Learner</th>
                    <th className="pb-2.5 font-semibold">Category</th>
                    <th className="pb-2.5 font-semibold">Best Score</th>
                    <th className="pb-2.5 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-surface-border)]">
                  {leaderboard.map((row, idx) => (
                    <tr key={`${row.displayName}-${row.categoryId}-${idx}`}>
                      <td className="py-3 font-bold tabular-nums text-[var(--color-ink-muted)]">
                        #{idx + 1}
                      </td>
                      <td className="py-3 font-semibold text-[var(--color-ink)]">
                        {row.displayName}
                      </td>
                      <td className="py-3 text-xs text-[var(--color-ink-soft)]">
                        {getCategoryMeta(row.categoryId).name}
                      </td>
                      <td className="py-3 font-bold tabular-nums text-brand-500">
                        {row.bestScore}/{row.total}{' '}
                        <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                          ({row.bestPercentage}%)
                        </span>
                      </td>
                      <td className="py-3 text-xs tabular-nums text-[var(--color-ink-soft)]">
                        {formatDuration(row.bestTimeSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>
          {historyError && (
            <p
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
            >
              {historyError}
            </p>
          )}

          {/* Best score per category */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {bestByCategory.map(({ category, attempts, best }) => {
              const Icon = ICONS[category.id];
              return (
                <div
                  key={category.id}
                  className="rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{
                          background: `linear-gradient(135deg, ${category.accentHex}, ${category.secondaryHex})`,
                        }}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-[var(--color-ink)]">
                          {category.name}
                        </h2>
                        <p className="text-xs text-[var(--color-ink-muted)]">
                          {attempts} attempt{attempts === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>
                    <Trophy className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="text-3xl font-extrabold tabular-nums text-[var(--color-ink)]">
                      {best ? `${best.percentage}%` : '—'}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-ink-muted)]">
                      {best ? `${best.score}/${best.total} · ${best.performanceLabel}` : 'No score yet'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {historyLoading ? (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-10 text-sm text-[var(--color-ink-soft)]">
              <Loader2 className="h-4 w-4 animate-spin text-brand-500" aria-hidden="true" />
              <span>Loading your quiz history…</span>
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-10 text-center">
              <BarChart3 className="h-10 w-10 text-brand-500/70" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-bold text-[var(--color-ink)]">
                No attempts recorded yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-[var(--color-ink-soft)]">
                Complete any quiz to see your score chart, best streaks, and attempt history here.
              </p>
              <Link
                to="/categories"
                className="mt-5 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600"
              >
                Start Your First Quiz
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Score Trend Chart */}
              <div className="rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[var(--color-ink)]">
                    Recent Accuracy (%)
                  </h2>
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    Last {chartData.length}
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,130,170,0.2)" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: 'var(--color-ink-muted)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: 'var(--color-ink-muted)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '14px',
                          border: '1px solid rgba(72,130,255,0.25)',
                          backgroundColor: 'rgba(10,14,32,0.92)',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="score" fill="#4882FF" radius={[8, 8, 0, 0]} maxBarSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Past Attempts Table */}
              <div className="flex flex-col rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 lg:col-span-7">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--color-ink)]">Past Attempts</h2>
                  <div className="flex flex-wrap gap-1">
                    {(['all', 'relational', 'technical', 'mathematical'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilter(tab)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                          filter === tab
                            ? 'bg-brand-500 text-white'
                            : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-surface-border)] text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                        <th className="pb-2.5 font-semibold">Category</th>
                        <th className="pb-2.5 font-semibold">Score</th>
                        <th className="pb-2.5 font-semibold">Level</th>
                        <th className="pb-2.5 font-semibold">Time</th>
                        <th className="pb-2.5 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-surface-border)]">
                      {filtered.map((item) => {
                        const meta = getCategoryMeta(item.category);
                        return (
                          <tr key={item.id} className="text-[var(--color-ink)]">
                            <td className="py-3 font-semibold">{meta.name}</td>
                            <td className="py-3 font-bold tabular-nums text-brand-500">
                              {item.score}/{item.total}{' '}
                              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                                ({item.percentage}%)
                              </span>
                            </td>
                            <td className="py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  item.performanceLabel === 'Expert'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                    : item.performanceLabel === 'Intermediate'
                                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                                      : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                                }`}
                              >
                                {item.performanceLabel}
                              </span>
                            </td>
                            <td className="py-3 text-xs tabular-nums text-[var(--color-ink-soft)]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {formatDuration(item.timeTakenSec)}
                              </span>
                            </td>
                            <td className="py-3 text-xs text-[var(--color-ink-muted)]">
                              {formatShortDate(item.completedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
