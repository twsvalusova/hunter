export interface Question {
  id: number;
  number: number;
  category: string;
  rawCategory: string;
  isHard: boolean;
  prompt: string;
  choices: string[];
  correctIndex: 0;
  hasImage: boolean;
}

export interface QuestionStats {
  attempts: number;
  errors: number;
  lastCorrect: boolean;
  lastAnsweredAt: string;
}

export type TestFilterMode =
  | 'all'
  | 'unanswered'
  | 'answered'
  | 'high_error'
  | 'favorites';

export interface ActiveTestQuestion {
  questionId: number;
  /** Maps displayed index (0..n-1) to original question.choices index (where 0 is always correct). */
  optionOrder: number[];
  /** Original choice index selected by the student, or null if not yet answered. */
  selectedOriginalIndex: number | null;
}

export interface CategoryScore {
  category: string;
  total: number;
  correct: number;
  percentage: number;
  passed: boolean;
}

export interface CompletedTest {
  id: string;
  title: string;
  filterMode: TestFilterMode;
  createdAt: string;
  completedAt: string;
  items: ActiveTestQuestion[];
  totalQuestions: number;
  correctCount: number;
  overallPercentage: number;
  categoryScores: CategoryScore[];
  passedOverallThreshold: boolean;
  passedAllCategoriesThreshold: boolean;
  passed: boolean;
}

export interface ActiveTestSession {
  id: string;
  title: string;
  filterMode: TestFilterMode;
  createdAt: string;
  currentIndex: number;
  items: ActiveTestQuestion[];
}

export type ThemeMode = 'dark' | 'light';
