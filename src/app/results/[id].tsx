import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { getQuestionImage, QUESTIONS_BY_ID } from '../../data/catalog';
import { useExam } from '../../store/ExamContext';
import type { ActiveTestQuestion, Question } from '../../types/exam';
import { PASS_CATEGORY_PERCENT, PASS_OVERALL_PERCENT } from '../../utils/scoring';

interface ReviewGroup {
  category: string;
  entries: {
    item: ActiveTestQuestion;
    question: Question;
  }[];
}

export default function TestResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const testId = String(id ?? '');
  const { palette, getCompletedTest, favoriteSet, toggleFavorite } = useExam();

  const completed = getCompletedTest(testId);

  const groupedReview = useMemo<ReviewGroup[]>(() => {
    if (!completed) return [];
    const byCat = new Map<string, ReviewGroup['entries']>();
    for (const item of completed.items) {
      const q = QUESTIONS_BY_ID.get(item.questionId);
      if (!q) continue;
      const list = byCat.get(q.category) ?? [];
      list.push({ item, question: q });
      byCat.set(q.category, list);
    }
    return Array.from(byCat.entries()).map(([category, entries]) => ({
      category,
      entries,
    }));
  }, [completed]);

  if (!completed) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safe, { backgroundColor: palette.background }]}
      >
        <View style={styles.missingWrap}>
          <EmptyState
            icon="file-text"
            title="Test result not found"
            subtitle="This completed test record could not be loaded."
          />
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            style={[
              styles.doneButton,
              { backgroundColor: palette.greenPrimary },
            ]}
          >
            <Text style={styles.doneButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      {/* Top Bar */}
      <View
        style={[
          styles.topBar,
          { borderBottomColor: palette.separator },
        ]}
      >
        <Pressable
          onPress={() => router.replace('/(tabs)')}
          hitSlop={10}
          style={styles.backBtn}
        >
          <Feather name="chevron-left" size={20} color={palette.greenPrimary} />
          <Text style={[styles.backText, { color: palette.greenPrimary }]}>
            Home
          </Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: palette.textPrimary }]}>
          Test Results
        </Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall Result Banner */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: palette.surface,
              borderColor: completed.passed
                ? palette.greenPrimary
                : palette.statusRed,
            },
          ]}
        >
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={[styles.testTitle, { color: palette.textSecondary }]}>
                {completed.title}
              </Text>
              <Text
                style={[
                  styles.overallScore,
                  {
                    color: completed.passed
                      ? palette.greenPrimary
                      : palette.statusRed,
                  },
                ]}
              >
                {completed.overallPercentage}%
              </Text>
              <Text
                style={[styles.scoreFraction, { color: palette.textTertiary }]}
              >
                {completed.correctCount} of {completed.totalQuestions} correct
              </Text>
            </View>

            <View
              style={[
                styles.verdictBadge,
                {
                  backgroundColor: completed.passed
                    ? palette.statusGreenSoft
                    : palette.statusRedSoft,
                },
              ]}
            >
              <Feather
                name={completed.passed ? 'check-circle' : 'x-circle'}
                size={18}
                color={
                  completed.passed ? palette.statusGreen : palette.statusRed
                }
              />
              <Text
                style={[
                  styles.verdictText,
                  {
                    color: completed.passed
                      ? palette.statusGreen
                      : palette.statusRed,
                  },
                ]}
              >
                {completed.passed ? 'PASSED' : 'FAILED'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.criteriaBox,
              { backgroundColor: palette.surfaceSecondary },
            ]}
          >
            <View style={styles.criteriaRow}>
              <Feather
                name={completed.passedOverallThreshold ? 'check' : 'x'}
                size={15}
                color={
                  completed.passedOverallThreshold
                    ? palette.statusGreen
                    : palette.statusRed
                }
              />
              <Text
                style={[styles.criteriaText, { color: palette.textPrimary }]}
              >
                Overall score ≥ {PASS_OVERALL_PERCENT}% (
                {completed.overallPercentage}%)
              </Text>
            </View>
            <View style={styles.criteriaRow}>
              <Feather
                name={completed.passedAllCategoriesThreshold ? 'check' : 'x'}
                size={15}
                color={
                  completed.passedAllCategoriesThreshold
                    ? palette.statusGreen
                    : palette.statusRed
                }
              />
              <Text
                style={[styles.criteriaText, { color: palette.textPrimary }]}
              >
                Every category ≥ {PASS_CATEGORY_PERCENT}%
              </Text>
            </View>
          </View>
        </View>

        {/* Per-Category Breakdown */}
        <Text style={[styles.sectionHeader, { color: palette.textSecondary }]}>
          SCORE BY CATEGORY
        </Text>
        <View
          style={[
            styles.categoryCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          {completed.categoryScores.map((cat, idx) => (
            <View
              key={cat.category}
              style={[
                styles.catRow,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: palette.separator,
                },
              ]}
            >
              <View style={styles.catTop}>
                <Text
                  style={[styles.catName, { color: palette.textPrimary }]}
                >
                  {cat.category}
                </Text>
                <View style={styles.catScoreRight}>
                  <Text
                    style={[
                      styles.catFraction,
                      { color: palette.textTertiary },
                    ]}
                  >
                    {cat.correct}/{cat.total}
                  </Text>
                  <Text
                    style={[
                      styles.catPct,
                      {
                        color: cat.passed
                          ? palette.greenPrimary
                          : palette.statusRed,
                      },
                    ]}
                  >
                    {cat.percentage}%
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.catBarTrack,
                  { backgroundColor: palette.surfaceSecondary },
                ]}
              >
                <View
                  style={[
                    styles.catBarFill,
                    {
                      width: `${Math.min(100, cat.percentage)}%`,
                      backgroundColor: cat.passed
                        ? palette.greenPrimary
                        : palette.statusRed,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Review Questions & Answers Grouped by Category */}
        <Text style={[styles.sectionHeader, { color: palette.textSecondary }]}>
          ANSWER REVIEW BY CATEGORY
        </Text>

        {groupedReview.map((group) => {
          const catMeta = completed.categoryScores.find(
            (c) => c.category === group.category
          );
          return (
            <View key={group.category} style={styles.reviewGroup}>
              <View style={styles.reviewGroupHeader}>
                <Text
                  style={[
                    styles.reviewGroupTitle,
                    { color: palette.textPrimary },
                  ]}
                >
                  {group.category}
                </Text>
                {catMeta && (
                  <Text
                    style={[
                      styles.reviewGroupPct,
                      {
                        color: catMeta.passed
                          ? palette.greenPrimary
                          : palette.statusRed,
                      },
                    ]}
                  >
                    {catMeta.percentage}% ({catMeta.correct}/{catMeta.total})
                  </Text>
                )}
              </View>

              {group.entries.map(({ item, question }) => {
                const isCorrect =
                  item.selectedOriginalIndex !== null &&
                  item.selectedOriginalIndex === question.correctIndex;
                const isFavorite = favoriteSet.has(question.id);
                const imgSource = getQuestionImage(question);
                const selectedText =
                  item.selectedOriginalIndex !== null
                    ? question.choices[item.selectedOriginalIndex]
                    : null;
                const correctText = question.choices[question.correctIndex];

                return (
                  <View
                    key={`${completed.id}-q-${question.id}`}
                    style={[
                      styles.reviewCard,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <View style={styles.reviewTopRow}>
                      <View style={styles.reviewBadgeRow}>
                        <Feather
                          name={isCorrect ? 'check-circle' : 'x-circle'}
                          size={15}
                          color={
                            isCorrect ? palette.statusGreen : palette.statusRed
                          }
                        />
                        <Text
                          style={[
                            styles.reviewNum,
                            { color: palette.textSecondary },
                          ]}
                        >
                          #{question.number}
                        </Text>
                        <Text
                          style={[
                            styles.reviewVerdict,
                            {
                              color: isCorrect
                                ? palette.statusGreen
                                : palette.statusRed,
                            },
                          ]}
                        >
                          {item.selectedOriginalIndex === null
                            ? 'Not answered'
                            : isCorrect
                            ? 'Correct'
                            : 'Incorrect'}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => toggleFavorite(question.id)}
                        hitSlop={8}
                      >
                        <Feather
                          name="bookmark"
                          size={17}
                          color={
                            isFavorite
                              ? palette.greenPrimary
                              : palette.textTertiary
                          }
                        />
                      </Pressable>
                    </View>

                    <Text
                      style={[
                        styles.reviewPrompt,
                        { color: palette.textPrimary },
                      ]}
                    >
                      {question.prompt}
                    </Text>

                    {imgSource && (
                      <Image
                        source={imgSource}
                        resizeMode="contain"
                        style={[
                          styles.reviewImage,
                          { backgroundColor: palette.surfaceSecondary },
                        ]}
                      />
                    )}

                    {!isCorrect && selectedText !== null && (
                      <View
                        style={[
                          styles.answerPill,
                          { backgroundColor: palette.statusRedSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.answerPillLabel,
                            { color: palette.statusRed },
                          ]}
                        >
                          Your answer:
                        </Text>
                        <Text
                          style={[
                            styles.answerPillText,
                            { color: palette.textPrimary },
                          ]}
                        >
                          {selectedText}
                        </Text>
                      </View>
                    )}

                    <View
                      style={[
                        styles.answerPill,
                        { backgroundColor: palette.greenSoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.answerPillLabel,
                          { color: palette.greenPrimary },
                        ]}
                      >
                        Correct answer:
                      </Text>
                      <Text
                        style={[
                          styles.answerPillText,
                          { color: palette.textPrimary },
                        ]}
                      >
                        {correctText}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  missingWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 16,
  },
  doneButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 68,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  topSpacer: {
    minWidth: 68,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 32,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 20,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  testTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  overallScore: {
    fontSize: 38,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  scoreFraction: {
    fontSize: 13,
    marginTop: 2,
  },
  verdictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  verdictText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  criteriaBox: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  criteriaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 2,
  },
  categoryCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    marginBottom: 22,
  },
  catRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    paddingRight: 8,
  },
  catScoreRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catFraction: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  catPct: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  catBarTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  reviewGroup: {
    marginBottom: 18,
  },
  reviewGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  reviewGroupTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  reviewGroupPct: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  reviewCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 13,
    marginBottom: 10,
    gap: 8,
  },
  reviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewNum: {
    fontSize: 12,
    fontWeight: '600',
  },
  reviewVerdict: {
    fontSize: 12,
    fontWeight: '700',
  },
  reviewPrompt: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  },
  reviewImage: {
    width: '100%',
    height: 165,
    borderRadius: 10,
  },
  answerPill: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  answerPillLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  answerPillText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
});
