import type { CategoryId, QuizResult } from '@/types';

const STORAGE_KEY = 'quizverse_results_v1';
const FEEDBACK_COOLDOWN_KEY = 'quizverse_feedback_last_sent';
const PREFS_KEY = 'quizverse_prefs_v1';

export interface StoredPreferences {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  timerSeconds: number;
  timerEnabled: boolean;
}

/**
 * Storage adapter interface so LocalStorage can be swapped for a database/API later.
 */
export interface ResultsRepository {
  getAll(): QuizResult[];
  save(result: QuizResult): QuizResult[];
  clear(): void;
  getBestByCategory(category: CategoryId): QuizResult | null;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const localResultsRepository: ResultsRepository = {
  getAll(): QuizResult[] {
    if (typeof window === 'undefined') return [];
    const items = safeParse<QuizResult[]>(window.localStorage.getItem(STORAGE_KEY), []);
    if (!Array.isArray(items)) return [];
    return items.sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    );
  },

  save(result: QuizResult): QuizResult[] {
    const existing = this.getAll();
    const updated = [result, ...existing].slice(0, 100);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
    return updated;
  },

  clear(): void {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },

  getBestByCategory(category: CategoryId): QuizResult | null {
    const matches = this.getAll().filter((r) => r.category === category);
    if (matches.length === 0) return null;
    return matches.reduce((best, curr) => {
      if (curr.percentage > best.percentage) return curr;
      if (curr.percentage === best.percentage && curr.timeTakenSec < best.timeTakenSec) {
        return curr;
      }
      return best;
    });
  },
};

export function loadPreferences(): StoredPreferences {
  const defaults: StoredPreferences = {
    theme: 'light',
    soundEnabled: true,
    timerSeconds: 30,
    timerEnabled: true,
  };
  if (typeof window === 'undefined') return defaults;
  return {
    ...defaults,
    ...safeParse<Partial<StoredPreferences>>(window.localStorage.getItem(PREFS_KEY), {}),
  };
}

export function savePreferences(prefs: StoredPreferences): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function getFeedbackCooldownRemainingMs(cooldownMs = 30_000): number {
  if (typeof window === 'undefined') return 0;
  const raw = window.localStorage.getItem(FEEDBACK_COOLDOWN_KEY);
  const last = raw ? Number(raw) : 0;
  if (!Number.isFinite(last) || last <= 0) return 0;
  const elapsed = Date.now() - last;
  return Math.max(0, cooldownMs - elapsed);
}

export function markFeedbackSent(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(FEEDBACK_COOLDOWN_KEY, String(Date.now()));
}
