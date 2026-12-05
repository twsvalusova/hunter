import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, EXAM_MODULES, QUESTIONS_PER_MODULE } from '../data/catalog';
import { useExam } from '../store/ExamContext';
import type { TestFilterMode } from '../types/exam';
import {
  getFilterModeLabel,
  selectQuestionsPerModule,
} from '../utils/scoring';

interface ModeOption {
  key: TestFilterMode;
  title: string;
  description: string;
  dotColor?: 'red' | 'green';
  icon: React.ComponentProps<typeof Feather>['name'];
}

const MODE_OPTIONS: ModeOption[] = [
  {
    key: 'all',
    title: 'All Questions',
    description: 'Mixed exam questions across selected categories',
    icon: 'layers',
  },
  {
    key: 'unanswered',
    title: 'Unanswered Questions',
    description: 'Focus on questions you have not practised yet',
    dotColor: 'red',
    icon: 'circle',
  },
  {
    key: 'answered',
    title: 'Answered Questions',
    description: 'Review questions you have already attempted',
    dotColor: 'green',
    icon: 'check-circle',
  },
  {
    key: 'high_error',
    title: '50% or Higher Error Rate',
    description: 'Drill your weakest questions until mastered',
    icon: 'alert-triangle',
  },
  {
    key: 'favorites',
    title: 'Favourites',
    description: 'Test yourself on bookmarked questions',
    icon: 'bookmark',
  },
];

type CountOption = 'exam_70' | 10 | 20 | 40 | 0; // 0 represents All matching

const QUESTION_COUNTS: { key: CountOption; label: string }[] = [
  { key: 'exam_70', label: '70 (10/mod)' },
  { key: 10, label: '10' },
  { key: 20, label: '20' },
  { key: 40, label: '40' },
  { key: 0, label: 'All' },
];

export default function NewTestModalScreen() {
  const { palette, getMatchingQuestions, startCustomTest } = useExam();
  const [filterMode, setFilterMode] = useState<TestFilterMode>('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [countChoice, setCountChoice] = useState<CountOption>('exam_70');

  const isModuleExam = countChoice === 'exam_70';

  const targetModules = useMemo(() => {
    if (selectedCategories.length > 0) return selectedCategories;
    return [...EXAM_MODULES];
  }, [selectedCategories]);

  const matchingPool = useMemo(
    () =>
      getMatchingQuestions(
        filterMode,
        isModuleExam ? targetModules : selectedCategories
      ),
    [getMatchingQuestions, filterMode, isModuleExam, targetModules, selectedCategories]
  );

  const moduleExamCount = useMemo(() => {
    if (!isModuleExam) return 0;
    return selectQuestionsPerModule({
      pool: matchingPool,
      perModule: QUESTIONS_PER_MODULE,
      modules: targetModules,
    }).length;
  }, [isModuleExam, matchingPool, targetModules]);

  const effectiveCount = isModuleExam
    ? moduleExamCount
    : countChoice === 0
    ? matchingPool.length
    : Math.min(countChoice, matchingPool.length);

  const toggleCategory = (catName: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catName)
        ? prev.filter((c) => c !== catName)
        : [...prev, catName]
    );
  };

  const handleStartTest = () => {
    if (effectiveCount === 0) return;
    const baseTitle =
      isModuleExam && filterMode === 'all' && selectedCategories.length === 0
        ? 'Official Exam (70 Qs)'
        : getFilterModeLabel(filterMode);
    const catSuffix =
      selectedCategories.length === 1
        ? ` · ${selectedCategories[0]}`
        : selectedCategories.length > 1
        ? ` · ${selectedCategories.length} topics`
        : '';

    const session = startCustomTest({
      filterMode,
      categories: isModuleExam ? targetModules : selectedCategories,
      count: effectiveCount,
      title: `${baseTitle}${catSuffix}`,
      perModule: isModuleExam ? QUESTIONS_PER_MODULE : undefined,
      modules: isModuleExam ? targetModules : undefined,
    });
    if (session) {
      router.replace(`/test/${session.id}`);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      {/* iOS modal header */}
      <View
        style={[
          styles.headerBar,
          { borderBottomColor: palette.separator },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
        >
          <Text style={[styles.cancelText, { color: palette.greyPrimary }]}>
            Cancel
          </Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: palette.textPrimary }]}>
          New Test
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          QUESTION SELECTION
        </Text>
        <View
          style={[
            styles.groupCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          {MODE_OPTIONS.map((opt, idx) => {
            const active = filterMode === opt.key;
            const available = getMatchingQuestions(
              opt.key,
              selectedCategories
            ).length;

            return (
              <React.Fragment key={opt.key}>
                {idx > 0 && (
                  <View
                    style={[
                      styles.divider,
                      { backgroundColor: palette.separator },
                    ]}
                  />
                )}
                <Pressable
                  onPress={() => setFilterMode(opt.key)}
                  style={[
                    styles.modeRow,
                    active && { backgroundColor: palette.greenSoft },
                  ]}
                >
                  <View style={styles.modeLeft}>
                    {opt.dotColor ? (
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor:
                              opt.dotColor === 'red'
                                ? palette.statusRed
                                : palette.statusGreen,
                          },
                        ]}
                      />
                    ) : (
                      <Feather
                        name={opt.icon}
                        size={16}
                        color={
                          active ? palette.greenPrimary : palette.textSecondary
                        }
                      />
                    )}
                    <View style={styles.modeTextCol}>
                      <Text
                        style={[
                          styles.modeTitle,
                          { color: palette.textPrimary },
                        ]}
                      >
                        {opt.title}
                      </Text>
                      <Text
                        style={[
                          styles.modeDesc,
                          { color: palette.textTertiary },
                        ]}
                      >
                        {opt.description}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.modeRight}>
                    <Text
                      style={[
                        styles.modeCount,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {available}
                    </Text>
                    <Feather
                      name={active ? 'check-circle' : 'circle'}
                      size={18}
                      color={
                        active ? palette.greenPrimary : palette.textTertiary
                      }
                    />
                  </View>
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>

        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          NUMBER OF QUESTIONS
        </Text>
        <View style={styles.countRow}>
          {QUESTION_COUNTS.map((opt) => {
            const active = countChoice === opt.key;
            return (
              <Pressable
                key={String(opt.key)}
                onPress={() => setCountChoice(opt.key)}
                style={[
                  styles.countPill,
                  opt.key === 'exam_70' && styles.countPillWide,
                  {
                    backgroundColor: active
                      ? palette.greenPrimary
                      : palette.surface,
                    borderColor: active
                      ? palette.greenPrimary
                      : palette.border,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.countPillText,
                    { color: active ? '#FFFFFF' : palette.textPrimary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {isModuleExam && (
          <Text style={[styles.moduleHint, { color: palette.textSecondary }]}>
            Draws 10 questions from each module ({targetModules.length}{' '}
            {targetModules.length === 1 ? 'module' : 'modules'} → up to{' '}
            {targetModules.length * QUESTIONS_PER_MODULE} questions).
          </Text>
        )}

        <View style={styles.catHeaderRow}>
          <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
            CATEGORIES ({selectedCategories.length === 0 ? 'ALL' : selectedCategories.length})
          </Text>
          {selectedCategories.length > 0 && (
            <Pressable onPress={() => setSelectedCategories([])}>
              <Text
                style={[styles.clearCatsText, { color: palette.greenPrimary }]}
              >
                Select All
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.catGrid}>
          {CATEGORIES.map((cat) => {
            const selected = selectedCategories.includes(cat.name);
            return (
              <Pressable
                key={cat.name}
                onPress={() => toggleCategory(cat.name)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: selected
                      ? palette.greenPrimary
                      : palette.surface,
                    borderColor: selected
                      ? palette.greenPrimary
                      : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    { color: selected ? '#FFFFFF' : palette.textPrimary },
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={[
            styles.rulesBox,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <Feather name="info" size={16} color={palette.greenPrimary} />
          <Text style={[styles.rulesText, { color: palette.textSecondary }]}>
            Passing requires at least <Text style={styles.bold}>80%</Text>{' '}
            overall and at least <Text style={styles.bold}>50%</Text> in every
            category included in the test.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Start CTA */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: palette.surface,
            borderTopColor: palette.separator,
          },
        ]}
      >
        <Pressable
          disabled={effectiveCount === 0}
          onPress={handleStartTest}
          style={({ pressed }) => [
            styles.startButton,
            {
              backgroundColor:
                effectiveCount === 0
                  ? palette.surfaceSecondary
                  : palette.greenPrimary,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.startButtonText,
              {
                color:
                  effectiveCount === 0 ? palette.textTertiary : '#FFFFFF',
              },
            ]}
          >
            {effectiveCount === 0
              ? 'No matching questions available'
              : `Start Test (${effectiveCount} ${
                  effectiveCount === 1 ? 'question' : 'questions'
                })`}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '500',
    minWidth: 56,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerSpacer: {
    minWidth: 56,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    marginBottom: 20,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 44,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  modeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    paddingRight: 8,
  },
  statusDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    marginHorizontal: 2.5,
  },
  modeTextCol: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  modeDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  modeRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeCount: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  countRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  countPill: {
    flex: 1,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillWide: {
    flex: 1.75,
  },
  countPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  moduleHint: {
    fontSize: 12,
    lineHeight: 16,
    marginLeft: 4,
    marginBottom: 16,
  },
  catHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearCatsText: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  rulesBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
  },
  rulesText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  startButton: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
