import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { QUESTIONS, QUESTIONS_BY_ID } from '../data/catalog';
import { DARK_PALETTE, LIGHT_PALETTE, type AppPalette } from '../theme/colors';
import type {
  ActiveTestSession,
  CompletedTest,
  Question,
  QuestionStats,
  TestFilterMode,
  ThemeMode,
} from '../types/exam';
import {
  createTestSession,
  filterQuestionsForTest,
  gradeTestSession,
} from '../utils/scoring';

const STORAGE_KEY = 'hunter_exam_state_v1';

interface PersistedState {
  themeMode: ThemeMode;
  statsById: Record<number, QuestionStats>;
  favoriteIds: number[];
  completedTests: CompletedTest[];
}

const DEFAULT_PERSISTED: PersistedState = {
  themeMode: 'dark',
  statsById: {},
  favoriteIds: [],
  completedTests: [],
};

interface StartTestOptions {
  filterMode: TestFilterMode;
  categories?: string[];
  count: number;
  title: string;
  perModule?: number;
  modules?: readonly string[];
}

interface ExamContextValue {
  isHydrated: boolean;
  themeMode: ThemeMode;
  palette: AppPalette;
  setThemeMode: (mode: ThemeMode) => void;
  toggleLightMode: (enabled: boolean) => void;
  statsById: Record<number, QuestionStats>;
  favoriteSet: Set<number>;
  toggleFavorite: (questionId: number) => void;
  completedTests: CompletedTest[];
  activeSessions: Record<string, ActiveTestSession>;
  getMatchingQuestions: (
    filterMode: TestFilterMode,
    categories?: string[]
  ) => Question[];
  startCustomTest: (options: StartTestOptions) => ActiveTestSession | null;
  selectTestAnswer: (
    testId: string,
    questionIndex: number,
    originalChoiceIndex: number
  ) => void;
  setTestQuestionIndex: (testId: string, nextIndex: number) => void;
  submitTest: (testId: string) => CompletedTest | null;
  abandonTest: (testId: string) => void;
  getCompletedTest: (testId: string) => CompletedTest | undefined;
  resetProgress: () => Promise<void>;
  answeredCount: number;
  unansweredCount: number;
  highErrorCount: number;
}

const ExamContext = createContext<ExamContextValue | null>(null);

export function ExamProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(DEFAULT_PERSISTED);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeSessions, setActiveSessions] = useState<
    Record<string, ActiveTestSession>
  >({});

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Partial<PersistedState>;
            setPersisted({
              themeMode: parsed.themeMode === 'light' ? 'light' : 'dark',
              statsById: parsed.statsById ?? {},
              favoriteIds: Array.isArray(parsed.favoriteIds)
                ? parsed.favoriteIds
                : [],
              completedTests: Array.isArray(parsed.completedTests)
                ? parsed.completedTests
                : [],
            });
          } catch {
            // Corrupt storage fallback: keep defaults
          }
        }
      })
      .finally(() => {
        if (mounted) setIsHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persistUpdate = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setPersisted((prev) => {
        const next = updater(prev);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
          // Ignore storage write error in restricted environments
        });
        return next;
      });
    },
    []
  );

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      persistUpdate((prev) => ({ ...prev, themeMode: mode }));
    },
    [persistUpdate]
  );

  const toggleLightMode = useCallback(
    (enabled: boolean) => {
      setThemeMode(enabled ? 'light' : 'dark');
    },
    [setThemeMode]
  );

  const favoriteSet = useMemo(
    () => new Set<number>(persisted.favoriteIds),
    [persisted.favoriteIds]
  );

  const toggleFavorite = useCallback(
    (questionId: number) => {
      persistUpdate((prev) => {
        const exists = prev.favoriteIds.includes(questionId);
        const favoriteIds = exists
          ? prev.favoriteIds.filter((id) => id !== questionId)
          : [questionId, ...prev.favoriteIds];
        return { ...prev, favoriteIds };
      });
    },
    [persistUpdate]
  );

  const getMatchingQuestions = useCallback(
    (filterMode: TestFilterMode, categories?: string[]) =>
      filterQuestionsForTest({
        questions: QUESTIONS,
        statsById: persisted.statsById,
        favoriteIds: favoriteSet,
        filterMode,
        categories,
      }),
    [persisted.statsById, favoriteSet]
  );

  const startCustomTest = useCallback(
    ({ filterMode, categories, count, title, perModule, modules }: StartTestOptions) => {
      const pool = getMatchingQuestions(filterMode, categories);
      if (pool.length === 0) return null;
      const session = createTestSession({
        pool,
        count: Math.min(count, pool.length),
        filterMode,
        title,
        perModule,
        modules,
      });
      if (session.items.length === 0) return null;
      setActiveSessions((prev) => ({ ...prev, [session.id]: session }));
      return session;
    },
    [getMatchingQuestions]
  );

  const selectTestAnswer = useCallback(
    (testId: string, questionIndex: number, originalChoiceIndex: number) => {
      setActiveSessions((prev) => {
        const session = prev[testId];
        if (!session) return prev;
        const items = session.items.map((item, idx) =>
          idx === questionIndex
            ? { ...item, selectedOriginalIndex: originalChoiceIndex }
            : item
        );
        return { ...prev, [testId]: { ...session, items } };
      });
    },
    []
  );

  const setTestQuestionIndex = useCallback(
    (testId: string, nextIndex: number) => {
      setActiveSessions((prev) => {
        const session = prev[testId];
        if (!session) return prev;
        const clamped = Math.max(
          0,
          Math.min(session.items.length - 1, nextIndex)
        );
        return { ...prev, [testId]: { ...session, currentIndex: clamped } };
      });
    },
    []
  );

  const submitTest = useCallback(
    (testId: string): CompletedTest | null => {
      const session = activeSessions[testId];
      if (!session) return null;

      const completed = gradeTestSession({
        session,
        questionsById: QUESTIONS_BY_ID,
      });

      const now = completed.completedAt;
      persistUpdate((prev) => {
        const nextStats: Record<number, QuestionStats> = { ...prev.statsById };
        for (const item of session.items) {
          if (item.selectedOriginalIndex === null) continue;
          const q = QUESTIONS_BY_ID.get(item.questionId);
          const isCorrect =
            item.selectedOriginalIndex === (q?.correctIndex ?? 0);
          const cur = nextStats[item.questionId];
          nextStats[item.questionId] = {
            attempts: (cur?.attempts ?? 0) + 1,
            errors: (cur?.errors ?? 0) + (isCorrect ? 0 : 1),
            lastCorrect: isCorrect,
            lastAnsweredAt: now,
          };
        }
        return {
          ...prev,
          statsById: nextStats,
          completedTests: [completed, ...prev.completedTests],
        };
      });

      setActiveSessions((prev) => {
        const next = { ...prev };
        delete next[testId];
        return next;
      });

      return completed;
    },
    [activeSessions, persistUpdate]
  );

  const abandonTest = useCallback((testId: string) => {
    setActiveSessions((prev) => {
      if (!prev[testId]) return prev;
      const next = { ...prev };
      delete next[testId];
      return next;
    });
  }, []);

  const getCompletedTest = useCallback(
    (testId: string) =>
      persisted.completedTests.find((test) => test.id === testId),
    [persisted.completedTests]
  );

  const resetProgress = useCallback(async () => {
    const clean: PersistedState = {
      themeMode: persisted.themeMode,
      statsById: {},
      favoriteIds: [],
      completedTests: [],
    };
    setPersisted(clean);
    setActiveSessions({});
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  }, [persisted.themeMode]);

  const { answeredCount, unansweredCount, highErrorCount } = useMemo(() => {
    let answered = 0;
    let highErr = 0;
    for (const q of QUESTIONS) {
      const st = persisted.statsById[q.id];
      if (st && st.attempts > 0) {
        answered += 1;
        if (st.errors / st.attempts >= 0.5) {
          highErr += 1;
        }
      }
    }
    return {
      answeredCount: answered,
      unansweredCount: QUESTIONS.length - answered,
      highErrorCount: highErr,
    };
  }, [persisted.statsById]);

  const palette =
    persisted.themeMode === 'light' ? LIGHT_PALETTE : DARK_PALETTE;

  const value = useMemo<ExamContextValue>(
    () => ({
      isHydrated,
      themeMode: persisted.themeMode,
      palette,
      setThemeMode,
      toggleLightMode,
      statsById: persisted.statsById,
      favoriteSet,
      toggleFavorite,
      completedTests: persisted.completedTests,
      activeSessions,
      getMatchingQuestions,
      startCustomTest,
      selectTestAnswer,
      setTestQuestionIndex,
      submitTest,
      abandonTest,
      getCompletedTest,
      resetProgress,
      answeredCount,
      unansweredCount,
      highErrorCount,
    }),
    [
      isHydrated,
      persisted.themeMode,
      persisted.statsById,
      persisted.completedTests,
      palette,
      setThemeMode,
      toggleLightMode,
      favoriteSet,
      toggleFavorite,
      activeSessions,
      getMatchingQuestions,
      startCustomTest,
      selectTestAnswer,
      setTestQuestionIndex,
      submitTest,
      abandonTest,
      getCompletedTest,
      resetProgress,
      answeredCount,
      unansweredCount,
      highErrorCount,
    ]
  );

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

export function useExam() {
  const ctx = useContext(ExamContext);
  if (!ctx) {
    throw new Error('useExam must be used inside ExamProvider');
  }
  return ctx;
}
