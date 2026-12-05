import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { QUESTIONS } from '../../data/catalog';
import { useExam } from '../../store/ExamContext';
import type { CompletedTest } from '../../types/exam';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function HomeScreen() {
  const {
    palette,
    completedTests,
    answeredCount,
    unansweredCount,
    highErrorCount,
    favoriteSet,
  } = useExam();

  const renderTestItem = ({ item }: { item: CompletedTest }) => {
    const passed = item.passed;
    return (
      <Pressable
        onPress={() => router.push(`/results/${item.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.title} result`}
        style={({ pressed }) => [
          styles.resultCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={styles.resultLeft}>
          <View style={styles.resultTitleRow}>
            <Text
              numberOfLines={1}
              style={[styles.resultTitle, { color: palette.textPrimary }]}
            >
              {item.title}
            </Text>
            <View
              style={[
                styles.passPill,
                {
                  backgroundColor: passed
                    ? palette.statusGreenSoft
                    : palette.statusRedSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.passPillText,
                  {
                    color: passed ? palette.statusGreen : palette.statusRed,
                  },
                ]}
              >
                {passed ? 'PASSED' : 'FAILED'}
              </Text>
            </View>
          </View>

          <Text style={[styles.resultMeta, { color: palette.textTertiary }]}>
            {formatDate(item.completedAt)} · {item.correctCount}/
            {item.totalQuestions} correct · {item.categoryScores.length}{' '}
            {item.categoryScores.length === 1 ? 'category' : 'categories'}
          </Text>
        </View>

        <View style={styles.resultRight}>
          <Text
            style={[
              styles.resultPct,
              {
                color: passed ? palette.greenPrimary : palette.statusRed,
              },
            ]}
          >
            {Math.round(item.overallPercentage)}%
          </Text>
          <Feather
            name="chevron-right"
            size={18}
            color={palette.textTertiary}
          />
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <FlatList
        data={completedTests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {/* Top screen title */}
            <View style={styles.topTitleRow}>
              <View>
                <Text
                  style={[styles.eyebrow, { color: palette.textTertiary }]}
                >
                  HUNTING LICENCE PREP
                </Text>
                <Text style={[styles.title, { color: palette.textPrimary }]}>
                  Home
                </Text>
              </View>
              <View
                style={[
                  styles.bankBadge,
                  { backgroundColor: palette.greyPill },
                ]}
              >
                <Text
                  style={[styles.bankBadgeText, { color: palette.textSecondary }]}
                >
                  {QUESTIONS.length.toLocaleString()} Qs
                </Text>
              </View>
            </View>

            {/* Prominent New Test CTA */}
            <Pressable
              onPress={() => router.push('/new-test')}
              accessibilityRole="button"
              accessibilityLabel="New Test"
              style={({ pressed }) => [
                styles.newTestButton,
                {
                  backgroundColor: palette.greenPrimary,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.newTestInner}>
                <View
                  style={[
                    styles.newTestIconCircle,
                    { backgroundColor: 'rgba(255,255,255,0.16)' },
                  ]}
                >
                  <Feather name="plus" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.newTestTextCol}>
                  <Text style={styles.newTestTitle}>New Test</Text>
                  <Text style={styles.newTestSubtitle}>
                    70 questions (10 per module) or custom practice filters
                  </Text>
                </View>
              </View>
              <Feather name="chevron-right" size={20} color="#FFFFFF" />
            </Pressable>

            {/* Compact study metrics card */}
            <View
              style={[
                styles.statsCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <View style={styles.statCell}>
                <View style={styles.statLabelRow}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: palette.statusGreen },
                    ]}
                  />
                  <Text
                    style={[styles.statLabel, { color: palette.textTertiary }]}
                  >
                    Answered
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: palette.textPrimary }]}>
                  {answeredCount}
                </Text>
              </View>

              <View
                style={[styles.statDivider, { backgroundColor: palette.separator }]}
              />

              <View style={styles.statCell}>
                <View style={styles.statLabelRow}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: palette.statusRed },
                    ]}
                  />
                  <Text
                    style={[styles.statLabel, { color: palette.textTertiary }]}
                  >
                    Unanswered
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: palette.textPrimary }]}>
                  {unansweredCount}
                </Text>
              </View>

              <View
                style={[styles.statDivider, { backgroundColor: palette.separator }]}
              />

              <View style={styles.statCell}>
                <View style={styles.statLabelRow}>
                  <Feather
                    name="alert-circle"
                    size={10}
                    color={palette.statusAmber}
                  />
                  <Text
                    style={[styles.statLabel, { color: palette.textTertiary }]}
                  >
                    ≥50% Err
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: palette.textPrimary }]}>
                  {highErrorCount}
                </Text>
              </View>

              <View
                style={[styles.statDivider, { backgroundColor: palette.separator }]}
              />

              <View style={styles.statCell}>
                <View style={styles.statLabelRow}>
                  <Feather
                    name="bookmark"
                    size={10}
                    color={palette.greenPrimary}
                  />
                  <Text
                    style={[styles.statLabel, { color: palette.textTertiary }]}
                  >
                    Saved
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: palette.textPrimary }]}>
                  {favoriteSet.size}
                </Text>
              </View>
            </View>

            <Text
              style={[styles.sectionHeader, { color: palette.textSecondary }]}
            >
              PREVIOUS TEST RESULTS
            </Text>
          </View>
        }
        renderItem={renderTestItem}
        ListEmptyComponent={
          <EmptyState
            icon="clipboard"
            title="No completed tests yet"
            subtitle="Tap New Test above to start your first hunting licence practice test. Completed tests appear here for full review."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  headerBlock: {
    marginBottom: 4,
  },
  topTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  bankBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 4,
  },
  bankBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  newTestButton: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  newTestInner: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  newTestIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newTestTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  newTestTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  newTestSubtitle: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 12,
    lineHeight: 16,
  },
  statsCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 20,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 10,
    marginLeft: 2,
  },
  resultCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultLeft: {
    flex: 1,
    paddingRight: 10,
  },
  resultTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  passPill: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  passPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  resultMeta: {
    fontSize: 12,
  },
  resultRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultPct: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
