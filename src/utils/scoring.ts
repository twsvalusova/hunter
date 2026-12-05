import type {
  ActiveTestQuestion,
  ActiveTestSession,
  CategoryScore,
  CompletedTest,
  Question,
  QuestionStats,
  TestFilterMode,
} from '../types/exam';

export const PASS_CATEGORY_PERCENT = 50;
export const PASS_OVERALL_PERCENT = 80;
export const QUESTIONS_PER_MODULE = 10;
export const EXAM_MODULE_CATEGORIES = [
  'M1: PO',
  'M2: PZaB',
  'M3: SoZaCHZ',
  'M4: LZaPP',
  'M5: PK',
  'M6: PP',
  'M7: PS',
] as const;

/** Fisher-Yates shuffle returning a new array. */
export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function isQuestionAnswered(stats?: QuestionStats): boolean {
  return Boolean(stats && stats.attempts > 0);
}

export function getQuestionErrorRate(stats?: QuestionStats): number {
  if (!stats || stats.attempts === 0) return 0;
  return stats.errors / stats.attempts;
}

export function isHighErrorQuestion(stats?: QuestionStats): boolean {
  return getQuestionErrorRate(stats) >= 0.5;
}

export function filterQuestionsForTest(params: {
  questions: readonly Question[];
  statsById: Record<number, QuestionStats>;
  favoriteIds: ReadonlySet<number>;
  filterMode: TestFilterMode;
  categories?: readonly string[];
}): Question[] {
  const { questions, statsById, favoriteIds, filterMode, categories } = params;
  const catSet =
    categories && categories.length > 0 ? new Set(categories) : null;

  return questions.filter((q) => {
    if (catSet && !catSet.has(q.category)) return false;
    const st = statsById[q.id];
    switch (filterMode) {
      case 'unanswered':
        return !isQuestionAnswered(st);
      case 'answered':
        return isQuestionAnswered(st);
      case 'high_error':
        return isHighErrorQuestion(st);
      case 'favorites':
        return favoriteIds.has(q.id);
      case 'all':
      default:
        return true;
    }
  });
}

export function selectQuestionsPerModule(params: {
  pool: readonly Question[];
  perModule?: number;
  modules?: readonly string[];
  rng?: () => number;
}): Question[] {
  const {
    pool,
    perModule = QUESTIONS_PER_MODULE,
    modules = EXAM_MODULE_CATEGORIES,
    rng = Math.random,
  } = params;

  const byModule = new Map<string, Question[]>();
  for (const mod of modules) {
    byModule.set(mod, []);
  }
  for (const q of pool) {
    const bucket = byModule.get(q.category);
    if (bucket) bucket.push(q);
  }

  const picked: Question[] = [];
  for (const mod of modules) {
    const bucket = byModule.get(mod) ?? [];
    picked.push(...shuffleArray(bucket, rng).slice(0, perModule));
  }
  return picked;
}

export function createTestSession(params: {
  pool: readonly Question[];
  count: number;
  filterMode: TestFilterMode;
  title: string;
  perModule?: number;
  modules?: readonly string[];
  rng?: () => number;
}): ActiveTestSession {
  const {
    pool,
    count,
    filterMode,
    title,
    perModule,
    modules = EXAM_MODULE_CATEGORIES,
    rng = Math.random,
  } = params;

  const selected =
    perModule !== undefined
      ? selectQuestionsPerModule({ pool, perModule, modules, rng })
      : shuffleArray(pool, rng).slice(0, Math.max(0, count));

  const items: ActiveTestQuestion[] = selected.map((q) => {
    const indices = q.choices.map((_, idx) => idx);
    return {
      questionId: q.id,
      optionOrder: shuffleArray(indices, rng),
      selectedOriginalIndex: null,
    };
  });

  return {
    id: `test_${Date.now()}_${Math.floor(rng() * 10000)}`,
    title,
    filterMode,
    createdAt: new Date().toISOString(),
    currentIndex: 0,
    items,
  };
}

export function gradeTestSession(params: {
  session: ActiveTestSession;
  questionsById: Map<number, Question>;
  completedAt?: string;
}): CompletedTest {
  const {
    session,
    questionsById,
    completedAt = new Date().toISOString(),
  } = params;

  const categoryTotals = new Map<string, { total: number; correct: number }>();
  let correctCount = 0;

  for (const item of session.items) {
    const q = questionsById.get(item.questionId);
    const category = q?.category ?? 'Nezaradené';
    const isCorrect =
      item.selectedOriginalIndex !== null &&
      item.selectedOriginalIndex === (q?.correctIndex ?? 0);

    if (isCorrect) correctCount += 1;

    const bucket = categoryTotals.get(category) ?? { total: 0, correct: 0 };
    bucket.total += 1;
    if (isCorrect) bucket.correct += 1;
    categoryTotals.set(category, bucket);
  }

  const totalQuestions = session.items.length;
  const overallPercentage =
    totalQuestions === 0
      ? 0
      : Math.round((correctCount / totalQuestions) * 1000) / 10;

  const moduleOrder = new Map<string, number>(
    EXAM_MODULE_CATEGORIES.map((mod, idx) => [mod, idx])
  );

  const categoryScores: CategoryScore[] = Array.from(
    categoryTotals.entries()
  )
    .map(([category, { total, correct }]) => {
      const percentage =
        total === 0 ? 0 : Math.round((correct / total) * 1000) / 10;
      return {
        category,
        total,
        correct,
        percentage,
        passed: percentage >= PASS_CATEGORY_PERCENT,
      };
    })
    .sort((a, b) => {
      const ia = moduleOrder.get(a.category) ?? Number.MAX_SAFE_INTEGER;
      const ib = moduleOrder.get(b.category) ?? Number.MAX_SAFE_INTEGER;
      if (ia !== ib) return ia - ib;
      return a.category.localeCompare(b.category);
    });

  const passedOverallThreshold = overallPercentage >= PASS_OVERALL_PERCENT;
  const passedAllCategoriesThreshold =
    categoryScores.length > 0 && categoryScores.every((c) => c.passed);

  return {
    id: session.id,
    title: session.title,
    filterMode: session.filterMode,
    createdAt: session.createdAt,
    completedAt,
    items: session.items,
    totalQuestions,
    correctCount,
    overallPercentage,
    categoryScores,
    passedOverallThreshold,
    passedAllCategoriesThreshold,
    passed: passedOverallThreshold && passedAllCategoriesThreshold,
  };
}

export function getFilterModeLabel(mode: TestFilterMode): string {
  switch (mode) {
    case 'unanswered':
      return 'Unanswered Questions';
    case 'answered':
      return 'Answered Questions';
    case 'high_error':
      return 'Error Rate ≥ 50%';
    case 'favorites':
      return 'Favourites';
    case 'all':
    default:
      return 'Practice Test';
  }
}
