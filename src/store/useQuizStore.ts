import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import type {
  AnswerRecord,
  CategoryId,
  CategoryMeta,
  Question,
  QuizResult,
  ReactionType,
  ShuffledQuestion,
  ThemeMode,
  UserProfile,
} from '@/types';
import { CATEGORIES } from '@/data/categories';
import { QUESTIONS } from '@/data/questions';
import { getPerformanceLabel, prepareShuffledQuiz } from '@/utils/shuffle';
import {
  loadPreferences,
  localResultsRepository,
  savePreferences,
} from '@/utils/storage';
import { soundEngine } from '@/utils/sound';
import { supabase } from '@/lib/supabase';
import {
  clearUserAttempts,
  fetchQuizCatalog,
  fetchUserAttempts,
  fetchUserProfile,
  saveAttemptToSupabase,
} from '@/utils/supabaseStorage';

interface QuizState {
  // Preferences
  theme: ThemeMode;
  soundEnabled: boolean;
  timerEnabled: boolean;
  timerSeconds: number;

  // Auth & Profile
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authModalOpen: boolean;

  // Remote catalog (falls back cleanly to static data)
  catalogCategories: CategoryMeta[];
  catalogQuestions: Question[];
  catalogLoading: boolean;
  catalogSource: 'local' | 'supabase';
  catalogError: string | null;

  // Active 3D mood & feedback reaction
  ambientCategory: CategoryId | null;
  reaction: ReactionType;

  // Active quiz session
  activeCategory: CategoryId | null;
  questions: ShuffledQuestion[];
  currentIndex: number;
  answers: Record<string, AnswerRecord>;
  quizStartedAt: number | null;
  questionStartedAt: number | null;
  latestResult: QuizResult | null;

  // Modal & History
  feedbackModalOpen: boolean;
  feedbackContextCategory: CategoryId | 'general';
  feedbackPromptedForResultId: string | null;
  history: QuizResult[];
  historyLoading: boolean;
  historyError: string | null;
  syncError: string | null;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  setTimerEnabled: (enabled: boolean) => void;
  setTimerSeconds: (seconds: number) => void;
  setAmbientCategory: (category: CategoryId | null) => void;
  triggerReaction: (reaction: ReactionType, resetMs?: number) => void;

  initBackend: () => () => void;
  refreshCatalog: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshHistory: () => Promise<void>;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signOut: () => Promise<void>;
  migrateGuestResultsToAccount: () => Promise<number>;

  startQuiz: (category: CategoryId) => void;
  submitAnswer: (questionId: string, selectedIndex: number | null, timedOut?: boolean) => void;
  goToNextQuestion: () => void;
  goToPreviousQuestion: () => void;
  finishQuiz: () => QuizResult | null;
  resetActiveQuiz: () => void;

  openFeedbackModal: (category?: CategoryId | 'general') => void;
  closeFeedbackModal: () => void;
  markFeedbackPrompted: (resultId: string) => void;
  clearHistory: () => Promise<void>;
}

const initialPrefs = loadPreferences();
let reactionTimeoutId: number | null = null;

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

applyThemeClass(initialPrefs.theme);

export const useQuizStore = create<QuizState>((set, get) => ({
  theme: initialPrefs.theme,
  soundEnabled: initialPrefs.soundEnabled,
  timerEnabled: initialPrefs.timerEnabled,
  timerSeconds: initialPrefs.timerSeconds,

  user: null,
  profile: null,
  authLoading: Boolean(supabase),
  authModalOpen: false,

  catalogCategories: [...CATEGORIES],
  catalogQuestions: [...QUESTIONS],
  catalogLoading: false,
  catalogSource: 'local',
  catalogError: null,

  ambientCategory: null,
  reaction: 'idle',

  activeCategory: null,
  questions: [],
  currentIndex: 0,
  answers: {},
  quizStartedAt: null,
  questionStartedAt: null,
  latestResult: null,

  feedbackModalOpen: false,
  feedbackContextCategory: 'general',
  feedbackPromptedForResultId: null,
  history: localResultsRepository.getAll(),
  historyLoading: false,
  historyError: null,
  syncError: null,

  setTheme: (theme) => {
    applyThemeClass(theme);
    const { soundEnabled, timerEnabled, timerSeconds } = get();
    savePreferences({ theme, soundEnabled, timerEnabled, timerSeconds });
    set({ theme });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
    soundEngine.playClick(get().soundEnabled);
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    const { theme, timerEnabled, timerSeconds } = get();
    savePreferences({ theme, soundEnabled: next, timerEnabled, timerSeconds });
    set({ soundEnabled: next });
    if (next) soundEngine.playClick(true);
  },

  setTimerEnabled: (timerEnabled) => {
    const { theme, soundEnabled, timerSeconds } = get();
    savePreferences({ theme, soundEnabled, timerEnabled, timerSeconds });
    set({ timerEnabled });
  },

  setTimerSeconds: (timerSeconds) => {
    const clamped = Math.max(10, Math.min(120, timerSeconds));
    const { theme, soundEnabled, timerEnabled } = get();
    savePreferences({ theme, soundEnabled, timerEnabled, timerSeconds: clamped });
    set({ timerSeconds: clamped });
  },

  setAmbientCategory: (ambientCategory) => set({ ambientCategory }),

  triggerReaction: (reaction, resetMs = 1300) => {
    if (reactionTimeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(reactionTimeoutId);
      reactionTimeoutId = null;
    }
    set({ reaction });
    if (reaction !== 'idle' && resetMs > 0 && typeof window !== 'undefined') {
      reactionTimeoutId = window.setTimeout(() => {
        set({ reaction: 'idle' });
        reactionTimeoutId = null;
      }, resetMs);
    }
  },

  initBackend: () => {
    void get().refreshCatalog();

    if (!supabase) {
      set({ authLoading: false });
      return () => undefined;
    }

    const client = supabase;
    let active = true;

    const loadUserState = async (user: User | null) => {
      if (!active) return;
      if (!user) {
        set({
          user: null,
          profile: null,
          authLoading: false,
          history: localResultsRepository.getAll(),
          historyLoading: false,
          historyError: null,
        });
        return;
      }

      set({ user, authLoading: false, historyLoading: true, historyError: null });
      try {
        const [profile, remoteHistory] = await Promise.all([
          fetchUserProfile(user.id),
          fetchUserAttempts(user.id),
        ]);
        if (!active) return;
        set({
          profile,
          history: remoteHistory,
          historyLoading: false,
        });
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error ? err.message : 'Failed to load account data.';
        set({ historyLoading: false, historyError: msg });
      }
    };

    void client.auth.getSession().then(({ data }) => {
      void loadUserState(data.session?.user ?? null);
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
      void loadUserState(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  },

  refreshCatalog: async () => {
    if (!supabase) return;
    set({ catalogLoading: true, catalogError: null });
    try {
      const catalog = await fetchQuizCatalog();
      if (catalog && catalog.categories.length > 0 && catalog.questions.length > 0) {
        set({
          catalogCategories: catalog.categories,
          catalogQuestions: catalog.questions,
          catalogSource: 'supabase',
          catalogLoading: false,
        });
      } else {
        set({ catalogLoading: false });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load quiz catalog.';
      set({ catalogLoading: false, catalogError: msg });
    }
  },

  refreshProfile: async () => {
    const user = get().user;
    if (!user || !supabase) return;
    const profile = await fetchUserProfile(user.id);
    set({ profile });
  },

  refreshHistory: async () => {
    const user = get().user;
    if (!user || !supabase) {
      set({ history: localResultsRepository.getAll(), historyError: null });
      return;
    }
    set({ historyLoading: true, historyError: null });
    try {
      const remoteHistory = await fetchUserAttempts(user.id);
      set({ history: remoteHistory, historyLoading: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load attempt history.';
      set({ historyLoading: false, historyError: msg });
    }
  },

  openAuthModal: () => set({ authModalOpen: true }),
  closeAuthModal: () => set({ authModalOpen: false }),

  signOut: async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    set({
      user: null,
      profile: null,
      authModalOpen: false,
      history: localResultsRepository.getAll(),
      syncError: null,
    });
  },

  migrateGuestResultsToAccount: async () => {
    const user = get().user;
    if (!user || !supabase) return 0;
    const guestItems = localResultsRepository.getAll();
    if (guestItems.length === 0) return 0;

    let count = 0;
    for (const item of guestItems) {
      await saveAttemptToSupabase(user.id, item);
      count += 1;
    }
    localResultsRepository.clear();
    await get().refreshHistory();
    return count;
  },

  startQuiz: (category) => {
    const rawQuestions = get().catalogQuestions.filter((q) => q.category === category);
    const prepared = prepareShuffledQuiz(rawQuestions);
    const now = Date.now();
    soundEngine.playClick(get().soundEnabled);

    set({
      activeCategory: category,
      ambientCategory: category,
      questions: prepared,
      currentIndex: 0,
      answers: {},
      quizStartedAt: now,
      questionStartedAt: now,
      latestResult: null,
      reaction: 'idle',
      feedbackModalOpen: false,
      feedbackContextCategory: category,
      syncError: null,
    });
  },

  submitAnswer: (questionId, selectedIndex, timedOut = false) => {
    const state = get();
    if (state.answers[questionId]) return;

    const question = state.questions.find((q) => q.id === questionId);
    if (!question) return;

    const isCorrect = selectedIndex !== null && selectedIndex === question.correctIndex;
    const elapsedSec = state.questionStartedAt
      ? Math.max(1, Math.round((Date.now() - state.questionStartedAt) / 1000))
      : state.timerSeconds;

    const record: AnswerRecord = {
      questionId: question.id,
      questionText: question.question,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
      timeSpentSec: elapsedSec,
      timedOut,
    };

    if (isCorrect) {
      soundEngine.playCorrect(state.soundEnabled);
      state.triggerReaction('correct', 1400);
    } else {
      soundEngine.playWrong(state.soundEnabled);
      state.triggerReaction('wrong', 1200);
    }

    set({
      answers: {
        ...state.answers,
        [questionId]: record,
      },
    });
  },

  goToNextQuestion: () => {
    const { currentIndex, questions, soundEnabled } = get();
    if (currentIndex < questions.length - 1) {
      soundEngine.playClick(soundEnabled);
      set({
        currentIndex: currentIndex + 1,
        questionStartedAt: Date.now(),
      });
    }
  },

  goToPreviousQuestion: () => {
    const { currentIndex, soundEnabled } = get();
    if (currentIndex > 0) {
      soundEngine.playClick(soundEnabled);
      set({
        currentIndex: currentIndex - 1,
        questionStartedAt: Date.now(),
      });
    }
  },

  finishQuiz: () => {
    const state = get();
    if (!state.activeCategory || state.questions.length === 0) return null;

    const compiledAnswers: AnswerRecord[] = state.questions.map((q) => {
      const existing = state.answers[q.id];
      if (existing) return existing;
      return {
        questionId: q.id,
        questionText: q.question,
        options: q.options,
        selectedIndex: null,
        correctIndex: q.correctIndex,
        isCorrect: false,
        explanation: q.explanation,
        timeSpentSec: 0,
        timedOut: false,
      };
    });

    const total = state.questions.length;
    const score = compiledAnswers.filter((a) => a.isCorrect).length;
    const percentage = Math.round((score / total) * 100);
    const totalTimeSec = state.quizStartedAt
      ? Math.max(1, Math.round((Date.now() - state.quizStartedAt) / 1000))
      : compiledAnswers.reduce((acc, a) => acc + a.timeSpentSec, 0);

    const localResult: QuizResult = {
      id: `qv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: state.activeCategory,
      score,
      total,
      percentage,
      performanceLabel: getPerformanceLabel(percentage),
      timeTakenSec: totalTimeSec,
      completedAt: new Date().toISOString(),
      answers: compiledAnswers,
    };

    soundEngine.playComplete(state.soundEnabled);
    state.triggerReaction('celebrate', 4000);

    if (state.user && supabase) {
      const userId = state.user.id;
      set({
        latestResult: localResult,
        history: [localResult, ...state.history],
        feedbackContextCategory: state.activeCategory,
        syncError: null,
      });

      void saveAttemptToSupabase(userId, localResult)
        .then((saved) => {
          set((prev) => ({
            latestResult: prev.latestResult?.id === localResult.id ? saved : prev.latestResult,
            history: [saved, ...prev.history.filter((h) => h.id !== localResult.id)],
          }));
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : 'Failed to sync result to cloud.';
          set({ syncError: msg });
        });
    } else {
      const updatedHistory = localResultsRepository.save(localResult);
      set({
        latestResult: localResult,
        history: updatedHistory,
        feedbackContextCategory: state.activeCategory,
        syncError: null,
      });
    }

    return localResult;
  },

  resetActiveQuiz: () => {
    set({
      activeCategory: null,
      questions: [],
      currentIndex: 0,
      answers: {},
      quizStartedAt: null,
      questionStartedAt: null,
      reaction: 'idle',
    });
  },

  openFeedbackModal: (category) => {
    const state = get();
    set({
      feedbackModalOpen: true,
      feedbackContextCategory:
        category ?? state.latestResult?.category ?? state.activeCategory ?? 'general',
    });
  },

  closeFeedbackModal: () => set({ feedbackModalOpen: false }),

  markFeedbackPrompted: (resultId) => set({ feedbackPromptedForResultId: resultId }),

  clearHistory: async () => {
    const user = get().user;
    if (user && supabase) {
      set({ historyLoading: true, historyError: null });
      try {
        await clearUserAttempts(user.id);
        set({ history: [], historyLoading: false });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to clear cloud history.';
        set({ historyLoading: false, historyError: msg });
      }
    } else {
      localResultsRepository.clear();
      set({ history: [] });
    }
  },
}));
