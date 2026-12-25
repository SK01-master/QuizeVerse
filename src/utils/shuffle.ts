import type { Question, ShuffledQuestion } from '@/types';

/**
 * Deterministic-safe Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = result[i];
    const target = result[j];
    if (current !== undefined && target !== undefined) {
      result[i] = target;
      result[j] = current;
    }
  }
  return result;
}

/**
 * Shuffles both the order of questions and each question's 4 options
 * while accurately tracking the updated `correctIndex`.
 */
export function prepareShuffledQuiz(questions: readonly Question[]): ShuffledQuestion[] {
  const shuffledQuestions = shuffleArray(questions);

  return shuffledQuestions.map((q) => {
    const indexedOptions = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));

    const shuffledOptions = shuffleArray(indexedOptions);
    const newCorrectIdx = shuffledOptions.findIndex((opt) => opt.isCorrect);

    const safeOptions: [string, string, string, string] = [
      shuffledOptions[0]?.text ?? q.options[0],
      shuffledOptions[1]?.text ?? q.options[1],
      shuffledOptions[2]?.text ?? q.options[2],
      shuffledOptions[3]?.text ?? q.options[3],
    ];

    const normalizedCorrectIndex = (
      newCorrectIdx >= 0 && newCorrectIdx <= 3 ? newCorrectIdx : 0
    ) as 0 | 1 | 2 | 3;

    return {
      ...q,
      options: safeOptions,
      correctIndex: normalizedCorrectIndex,
      originalCorrectIndex: q.correctIndex,
    };
  });
}

export function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getPerformanceLabel(percentage: number): 'Beginner' | 'Intermediate' | 'Expert' {
  if (percentage >= 80) return 'Expert';
  if (percentage >= 50) return 'Intermediate';
  return 'Beginner';
}
