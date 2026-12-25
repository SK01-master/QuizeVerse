import { supabase } from '@/lib/supabase';
import type {
  AnswerRecord,
  CategoryId,
  CategoryMeta,
  DifficultyLevel,
  FeedbackPayload,
  FeedbackRecord,
  LeaderboardEntry,
  PerformanceLabel,
  Question,
  QuizResult,
  UserProfile,
  UserRole,
} from '@/types';
import type { Database, Json } from '@/types/database';

type CategoryRow = Database['public']['Tables']['categories']['Row'];
type QuestionRow = Database['public']['Tables']['questions']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type FeedbackRow = Database['public']['Tables']['feedback']['Row'];

function toOptionsTuple(raw: Json): [string, string, string, string] {
  if (Array.isArray(raw) && raw.length === 4) {
    return [
      String(raw[0] ?? ''),
      String(raw[1] ?? ''),
      String(raw[2] ?? ''),
      String(raw[3] ?? ''),
    ];
  }
  return ['Option A', 'Option B', 'Option C', 'Option D'];
}

function toMoodColors(raw: Json): CategoryMeta['moodColors'] {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    return {
      primary: typeof obj.primary === 'string' ? obj.primary : '#4882ff',
      secondary: typeof obj.secondary === 'string' ? obj.secondary : '#22d3ee',
      accent: typeof obj.accent === 'string' ? obj.accent : '#93c5fd',
      bgTop: typeof obj.bgTop === 'string' ? obj.bgTop : '#4882ff',
      bgBottom: typeof obj.bgBottom === 'string' ? obj.bgBottom : '#3342c8',
    };
  }
  return {
    primary: '#4882ff',
    secondary: '#22d3ee',
    accent: '#93c5fd',
    bgTop: '#4882ff',
    bgBottom: '#3342c8',
  };
}

function mapCategoryRow(row: CategoryRow, questionCount: number): CategoryMeta {
  return {
    id: row.id as CategoryId,
    name: row.name,
    shortLabel: row.short_label,
    tagline: row.tagline,
    description: row.description,
    questionCount,
    accentHex: row.accent_hex,
    secondaryHex: row.secondary_hex,
    gradientClass: row.gradient_class,
    moodColors: toMoodColors(row.mood_colors),
    topics: Array.isArray(row.topics) ? row.topics : [],
  };
}

function mapQuestionRow(row: QuestionRow): Question {
  const correctIndex = Math.max(0, Math.min(3, row.correct_index)) as 0 | 1 | 2 | 3;
  return {
    id: row.id,
    category: row.category_id as CategoryId,
    topic: row.topic,
    difficulty: row.difficulty as DifficultyLevel,
    question: row.question,
    options: toOptionsTuple(row.options),
    correctIndex,
    explanation: row.explanation,
  };
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    role: (row.role === 'admin' ? 'admin' : 'user') as UserRole,
    avatarUrl: row.avatar_url,
    showOnLeaderboard: row.show_on_leaderboard,
    createdAt: row.created_at,
  };
}

function mapFeedbackRow(row: FeedbackRow): FeedbackRecord {
  return {
    id: row.id,
    userId: row.user_id,
    attemptId: row.attempt_id,
    name: row.name,
    email: row.email,
    rating: row.rating,
    comments: row.comments,
    categoryId: row.category_id,
    scoreSnapshot: row.score_snapshot,
    createdAt: row.created_at,
  };
}

export async function fetchQuizCatalog(): Promise<{
  categories: CategoryMeta[];
  questions: Question[];
} | null> {
  if (!supabase) return null;

  const [catRes, qRes] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('questions').select('*').eq('is_active', true).order('id'),
  ]);

  if (catRes.error) throw catRes.error;
  if (qRes.error) throw qRes.error;

  const questions = (qRes.data ?? []).map(mapQuestionRow);
  const categories = (catRes.data ?? []).map((row) => {
    const count = questions.filter((q) => q.category === row.id).length;
    return mapCategoryRow(row, count);
  });

  return { categories, questions };
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data ? mapProfileRow(data) : null;
}

export async function updateUserProfile(
  userId: string,
  updates: { displayName?: string; showOnLeaderboard?: boolean },
): Promise<UserProfile> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const payload: Database['public']['Tables']['profiles']['Update'] = {};
  if (updates.displayName !== undefined) {
    payload.display_name = updates.displayName.trim().slice(0, 80);
  }
  if (updates.showOnLeaderboard !== undefined) {
    payload.show_on_leaderboard = updates.showOnLeaderboard;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return mapProfileRow(data);
}

export async function fetchUserAttempts(userId: string): Promise<QuizResult[]> {
  if (!supabase) return [];

  const { data: attempts, error } = await supabase
    .from('quiz_attempts')
    .select('*, quiz_attempt_answers(*)')
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(100);

  if (error) throw error;

  return (attempts ?? []).map((row) => {
    const answers: AnswerRecord[] = (row.quiz_attempt_answers ?? []).map((a) => ({
      questionId: a.question_id ?? a.id,
      questionText: a.question_text,
      options: toOptionsTuple(a.options),
      selectedIndex: a.selected_index,
      correctIndex: Math.max(0, Math.min(3, a.correct_index)) as 0 | 1 | 2 | 3,
      isCorrect: a.is_correct,
      explanation: a.explanation,
      timeSpentSec: a.time_spent_sec,
      timedOut: a.timed_out,
    }));

    return {
      id: row.id,
      category: row.category_id as CategoryId,
      score: row.score,
      total: row.total,
      percentage: Number(row.percentage ?? 0),
      performanceLabel: row.performance_label as PerformanceLabel,
      timeTakenSec: row.time_taken_sec,
      completedAt: row.completed_at,
      answers,
    };
  });
}

export async function saveAttemptToSupabase(
  userId: string,
  result: QuizResult,
): Promise<QuizResult> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data: attempt, error: attemptError } = await supabase
    .from('quiz_attempts')
    .insert({
      user_id: userId,
      category_id: result.category,
      score: result.score,
      total: result.total,
      performance_label: result.performanceLabel,
      time_taken_sec: result.timeTakenSec,
      completed_at: result.completedAt,
    })
    .select('*')
    .single();

  if (attemptError) throw attemptError;

  if (result.answers.length > 0) {
    const answerRows: Database['public']['Tables']['quiz_attempt_answers']['Insert'][] =
      result.answers.map((a) => ({
        attempt_id: attempt.id,
        question_id: a.questionId.startsWith('qv-') ? null : a.questionId,
        question_text: a.questionText,
        options: a.options,
        selected_index: a.selectedIndex,
        correct_index: a.correctIndex,
        is_correct: a.isCorrect,
        explanation: a.explanation,
        time_spent_sec: a.timeSpentSec,
        timed_out: a.timedOut,
      }));

    const { error: ansError } = await supabase.from('quiz_attempt_answers').insert(answerRows);
    if (ansError) {
      // Log without dropping the parent attempt record
      console.error('Failed to persist answer breakdown:', ansError);
    }
  }

  return {
    ...result,
    id: attempt.id,
    percentage: Number(attempt.percentage ?? result.percentage),
    completedAt: attempt.completed_at,
  };
}

export async function clearUserAttempts(userId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('quiz_attempts').delete().eq('user_id', userId);
  if (error) throw error;
}

export async function fetchLeaderboard(
  categoryId: CategoryId | null,
  limit = 20,
): Promise<LeaderboardEntry[]> {
  if (!supabase) return [];

  const { data, error } = await supabase.rpc('get_leaderboard', {
    p_category_id: categoryId ?? undefined,
    p_limit: limit,
  });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    displayName: row.display_name,
    categoryId: row.category_id as CategoryId,
    bestScore: row.best_score,
    total: row.total,
    bestPercentage: Number(row.best_percentage),
    bestTimeSec: row.best_time_sec,
    completedAt: row.completed_at,
  }));
}

export async function saveFeedbackToSupabase(
  payload: FeedbackPayload,
  userId: string | null,
  attemptId: string | null,
): Promise<void> {
  if (!supabase) return;
  const isUuid = (val: string | null) =>
    Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

  const { error } = await supabase.from('feedback').insert({
    user_id: userId,
    attempt_id: userId && isUuid(attemptId) ? attemptId : null,
    name: payload.name.trim().slice(0, 80) || null,
    email: payload.email.trim().slice(0, 120) || null,
    rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
    comments: payload.comments.trim().slice(0, 1000) || null,
    category_id: payload.category,
    score_snapshot:
      payload.score !== undefined && payload.total !== undefined
        ? `${payload.score}/${payload.total}`
        : null,
  });

  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Admin helpers (RLS enforces private.is_admin() server-side)
// ---------------------------------------------------------------------------

export async function fetchAllQuestionsAdmin(): Promise<(Question & { isActive: boolean })[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .order('category_id')
    .order('id');

  if (error) throw error;
  return (data ?? []).map((row) => ({ ...mapQuestionRow(row), isActive: row.is_active }));
}

export async function upsertQuestionAdmin(
  input: Question & { isActive?: boolean },
): Promise<Question & { isActive: boolean }> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('questions')
    .upsert({
      id: input.id.trim(),
      category_id: input.category,
      topic: input.topic?.trim() || input.category,
      difficulty: input.difficulty ?? 'Medium',
      question: input.question.trim(),
      options: input.options,
      correct_index: input.correctIndex,
      explanation: input.explanation.trim(),
      is_active: input.isActive ?? true,
    })
    .select('*')
    .single();

  if (error) throw error;
  return { ...mapQuestionRow(data), isActive: data.is_active };
}

export async function deleteQuestionAdmin(questionId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('questions').delete().eq('id', questionId);
  if (error) throw error;
}

export async function fetchAllFeedbackAdmin(): Promise<FeedbackRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return (data ?? []).map(mapFeedbackRow);
}

export async function deleteFeedbackAdmin(feedbackId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('feedback').delete().eq('id', feedbackId);
  if (error) throw error;
}

export async function fetchAdminStats(): Promise<{
  totalUsers: number;
  totalAttempts: number;
  totalQuestions: number;
  totalFeedback: number;
}> {
  if (!supabase) {
    return { totalUsers: 0, totalAttempts: 0, totalQuestions: 0, totalFeedback: 0 };
  }
  const [u, a, q, f] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('quiz_attempts').select('id', { count: 'exact', head: true }),
    supabase.from('questions').select('id', { count: 'exact', head: true }),
    supabase.from('feedback').select('id', { count: 'exact', head: true }),
  ]);

  return {
    totalUsers: u.count ?? 0,
    totalAttempts: a.count ?? 0,
    totalQuestions: q.count ?? 0,
    totalFeedback: f.count ?? 0,
  };
}
