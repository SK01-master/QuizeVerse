export type CategoryId = 'relational' | 'technical' | 'mathematical';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type PerformanceLabel = 'Beginner' | 'Intermediate' | 'Expert';

export type ThemeMode = 'light' | 'dark';

export type ReactionType = 'idle' | 'correct' | 'wrong' | 'celebrate';

export interface Question {
  id: string;
  category: CategoryId;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty?: DifficultyLevel;
  topic?: string;
}

export interface ShuffledQuestion extends Omit<Question, 'options' | 'correctIndex'> {
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  originalCorrectIndex: 0 | 1 | 2 | 3;
}

export interface AnswerRecord {
  questionId: string;
  questionText: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: 0 | 1 | 2 | 3;
  isCorrect: boolean;
  explanation: string;
  timeSpentSec: number;
  timedOut: boolean;
}

export interface QuizResult {
  id: string;
  category: CategoryId;
  score: number;
  total: number;
  percentage: number;
  performanceLabel: PerformanceLabel;
  timeTakenSec: number;
  completedAt: string;
  answers: AnswerRecord[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  questionCount: number;
  accentHex: string;
  secondaryHex: string;
  gradientClass: string;
  moodColors: {
    primary: string;
    secondary: string;
    accent: string;
    bgTop: string;
    bgBottom: string;
  };
  topics: string[];
}

export interface FeedbackPayload {
  name: string;
  email: string;
  rating: number;
  comments: string;
  category: CategoryId | 'general';
  score?: number;
  total?: number;
  timestamp: string;
  honeypot?: string;
}

export interface EmailSendResult {
  ok: boolean;
  mode: 'emailjs' | 'api' | 'demo';
  message: string;
}

export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  displayName: string;
  role: UserRole;
  avatarUrl: string | null;
  showOnLeaderboard: boolean;
  createdAt: string;
}

export interface LeaderboardEntry {
  displayName: string;
  categoryId: CategoryId;
  bestScore: number;
  total: number;
  bestPercentage: number;
  bestTimeSec: number;
  completedAt: string;
}

export interface FeedbackRecord {
  id: string;
  userId: string | null;
  attemptId: string | null;
  name: string | null;
  email: string | null;
  rating: number;
  comments: string | null;
  categoryId: string;
  scoreSnapshot: string | null;
  createdAt: string;
}
