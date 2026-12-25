import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  Loader2,
  MessageSquare,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useQuizStore } from '@/store/useQuizStore';
import {
  deleteFeedbackAdmin,
  deleteQuestionAdmin,
  fetchAdminStats,
  fetchAllFeedbackAdmin,
  fetchAllQuestionsAdmin,
  upsertQuestionAdmin,
} from '@/utils/supabaseStorage';
import { formatShortDate } from '@/utils/shuffle';
import type { CategoryId, DifficultyLevel, FeedbackRecord, Question } from '@/types';

type AdminQuestion = Question & { isActive: boolean };

const EMPTY_FORM: {
  id: string;
  category: CategoryId;
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  opt0: string;
  opt1: string;
  opt2: string;
  opt3: string;
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  isActive: boolean;
} = {
  id: '',
  category: 'technical',
  topic: '',
  difficulty: 'Medium',
  question: '',
  opt0: '',
  opt1: '',
  opt2: '',
  opt3: '',
  correctIndex: 0,
  explanation: '',
  isActive: true,
};

export function AdminPage() {
  const user = useQuizStore((s) => s.user);
  const profile = useQuizStore((s) => s.profile);
  const authLoading = useQuizStore((s) => s.authLoading);
  const openAuthModal = useQuizStore((s) => s.openAuthModal);
  const refreshCatalog = useQuizStore((s) => s.refreshCatalog);

  const [tab, setTab] = useState<'questions' | 'feedback'>('questions');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAttempts: 0,
    totalQuestions: 0,
    totalFeedback: 0,
  });
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const isAdmin = profile?.role === 'admin';

  const loadData = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [s, q, f] = await Promise.all([
        fetchAdminStats(),
        fetchAllQuestionsAdmin(),
        fetchAllFeedbackAdmin(),
      ]);
      setStats(s);
      setQuestions(q);
      setFeedback(f);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!form.id.trim() || !form.question.trim() || !form.explanation.trim()) {
      setError('Question ID, prompt, and explanation are required.');
      return;
    }
    if (!form.opt0.trim() || !form.opt1.trim() || !form.opt2.trim() || !form.opt3.trim()) {
      setError('All 4 options are required.');
      return;
    }

    setSaving(true);
    try {
      await upsertQuestionAdmin({
        id: form.id.trim(),
        category: form.category,
        topic: form.topic.trim() || form.category,
        difficulty: form.difficulty,
        question: form.question.trim(),
        options: [form.opt0.trim(), form.opt1.trim(), form.opt2.trim(), form.opt3.trim()],
        correctIndex: form.correctIndex,
        explanation: form.explanation.trim(),
        isActive: form.isActive,
      });
      setForm(EMPTY_FORM);
      setNotice('Question saved to Supabase.');
      await Promise.all([loadData(), refreshCatalog()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    setError(null);
    try {
      await deleteQuestionAdmin(id);
      await Promise.all([loadData(), refreshCatalog()]);
      setNotice(`Deleted question ${id}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete question.');
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    setError(null);
    try {
      await deleteFeedbackAdmin(id);
      await loadData();
      setNotice('Feedback entry removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete feedback.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex w-full flex-1 items-center justify-center bg-[var(--color-surface)] p-10">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" aria-hidden="true" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex w-full flex-1 flex-col items-center justify-center bg-[var(--color-surface)] p-8 text-center">
        <div className="max-w-md rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--color-ink)]">Admin access required</h1>
          <p className="mt-2 text-sm text-[var(--color-ink-soft)]">
            {user
              ? 'Your account does not have admin privileges. Access is enforced by Postgres RLS.'
              : 'Sign in with an administrator account to manage questions and review feedback.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            {!user && (
              <button
                type="button"
                onClick={openAuthModal}
                className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-brand-600"
              >
                Sign In
              </button>
            )}
            <Link
              to="/"
              className="rounded-full bg-[var(--color-surface-subtle)] px-6 py-2.5 text-sm font-semibold text-[var(--color-ink-soft)]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-5 bg-[var(--color-surface)] p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin Console · RLS Enforced</span>
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-ink)]">
            QuizVerse <span className="italic font-medium text-brand-500">management</span>
          </h1>
        </div>

        <div className="inline-flex rounded-full border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => setTab('questions')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'questions' ? 'bg-brand-500 text-white' : 'text-[var(--color-ink-soft)]'
            }`}
          >
            Questions ({stats.totalQuestions})
          </button>
          <button
            type="button"
            onClick={() => setTab('feedback')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'feedback' ? 'bg-brand-500 text-white' : 'text-[var(--color-ink-soft)]'
            }`}
          >
            Feedback ({stats.totalFeedback})
          </button>
        </div>
      </div>

      {/* Stat Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Registered Users', value: stats.totalUsers, icon: Users },
          { label: 'Total Attempts', value: stats.totalAttempts, icon: Database },
          { label: 'Questions', value: stats.totalQuestions, icon: Plus },
          { label: 'Feedback Entries', value: stats.totalFeedback, icon: MessageSquare },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-4"
          >
            <Icon className="h-4 w-4 text-brand-500" aria-hidden="true" />
            <p className="mt-2 text-2xl font-extrabold tabular-nums text-[var(--color-ink)]">
              {value}
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">{label}</p>
          </div>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300"
        >
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </p>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center p-10">
          <Loader2 className="h-5 w-5 animate-spin text-brand-500" aria-hidden="true" />
        </div>
      ) : tab === 'questions' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Add/Edit Form */}
          <form
            onSubmit={handleSaveQuestion}
            className="space-y-3 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-[var(--color-ink)]">Add / Update Question</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                placeholder="ID (e.g. tech-11)"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                className="rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CategoryId })}
                className="rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
              >
                <option value="relational">Relational</option>
                <option value="technical">Technical</option>
                <option value="mathematical">Mathematical</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                placeholder="Topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm({ ...form, difficulty: e.target.value as DifficultyLevel })
                }
                className="rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Question prompt (supports $LaTeX$)"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
            {(['opt0', 'opt1', 'opt2', 'opt3'] as const).map((key, idx) => (
              <input
                key={key}
                placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-1.5 text-xs outline-none focus:border-brand-500"
              />
            ))}
            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold text-[var(--color-ink-muted)]">Correct:</span>
              <select
                value={form.correctIndex}
                onChange={(e) =>
                  setForm({ ...form, correctIndex: Number(e.target.value) as 0 | 1 | 2 | 3 })
                }
                className="rounded-lg border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-2.5 py-1 text-xs"
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
              <label className="ml-auto flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Active</span>
              </label>
            </div>
            <textarea
              rows={2}
              placeholder="Explanation"
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="w-full rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-glow hover:bg-brand-600 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>Save Question</span>
            </button>
          </form>

          {/* Existing Questions List */}
          <div className="max-h-[540px] space-y-2.5 overflow-y-auto rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5 lg:col-span-7">
            <h2 className="text-base font-bold text-[var(--color-ink)]">
              Question Bank ({questions.length})
            </h2>
            {questions.map((q) => (
              <div
                key={q.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)]/60 p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-bold text-brand-500">{q.id}</span>
                    <span className="rounded-full bg-white/60 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-white/10">
                      {q.category}
                    </span>
                    <span className="text-[10px] text-[var(--color-ink-muted)]">{q.difficulty}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 font-medium text-[var(--color-ink)]">
                    {q.question}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        id: q.id,
                        category: q.category,
                        topic: q.topic ?? '',
                        difficulty: q.difficulty ?? 'Medium',
                        question: q.question,
                        opt0: q.options[0],
                        opt1: q.options[1],
                        opt2: q.options[2],
                        opt3: q.options[3],
                        correctIndex: q.correctIndex,
                        explanation: q.explanation,
                        isActive: q.isActive,
                      })
                    }
                    className="rounded-full bg-brand-100 px-3 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteQuestion(q.id)}
                    aria-label={`Delete question ${q.id}`}
                    className="rounded-full p-1.5 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-bento border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-5">
          {feedback.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--color-ink-soft)]">
              No feedback submissions yet.
            </p>
          ) : (
            feedback.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-surface-border)] bg-[var(--color-surface-subtle)]/60 p-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                      {item.rating}/5
                    </span>
                    <span className="text-xs font-bold capitalize text-brand-500">
                      {item.categoryId}
                    </span>
                    {item.scoreSnapshot && (
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        Score: {item.scoreSnapshot}
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--color-ink-muted)]">
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-ink)]">
                    {item.comments || 'No additional comments.'}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    {item.name || 'Anonymous'} · {item.email || 'No email'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteFeedback(item.id)}
                  aria-label="Delete feedback entry"
                  className="shrink-0 self-start rounded-full p-2 text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
