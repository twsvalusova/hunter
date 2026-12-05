import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
  Alert,
  Image,
  Platform,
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

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export default function TestQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const testId = String(id ?? '');

  const {
    palette,
    activeSessions,
    favoriteSet,
    toggleFavorite,
    selectTestAnswer,
    setTestQuestionIndex,
    submitTest,
    abandonTest,
  } = useExam();

  const session = activeSessions[testId];

  if (!session || session.items.length === 0) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safe, { backgroundColor: palette.background }]}
      >
        <View style={styles.missingWrap}>
          <EmptyState
            icon="alert-circle"
            title="Test session unavailable"
            subtitle="This practice test is no longer active."
          />
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            style={[
              styles.returnBtn,
              { backgroundColor: palette.greenPrimary },
            ]}
          >
            <Text style={styles.returnBtnText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const total = session.items.length;
  const currentIdx = session.currentIndex;
  const currentItem = session.items[currentIdx];
  const question = QUESTIONS_BY_ID.get(currentItem.questionId);

  if (!question) {
    return null;
  }

  const answeredInTest = session.items.filter(
    (it) => it.selectedOriginalIndex !== null
  ).length;
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === total - 1;
  const isFavorite = favoriteSet.has(question.id);
  const imageSource = getQuestionImage(question);
  const progressPct = Math.round(((currentIdx + 1) / total) * 100);

  const handleFinish = () => {
    const completed = submitTest(testId);
    if (completed) {
      router.replace(`/results/${completed.id}`);
    }
  };

  const handleClose = () => {
    if (answeredInTest === 0) {
      abandonTest(testId);
      router.replace('/(tabs)');
      return;
    }
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' &&
        window.confirm('Discard current practice test?');
      if (ok) {
        abandonTest(testId);
        router.replace('/(tabs)');
      }
      return;
    }
    Alert.alert(
      'Leave Test?',
      'Your answers for this unfinished test will not be saved.',
      [
        { text: 'Keep Testing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            abandonTest(testId);
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={handleClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close test"
          style={styles.iconBtn}
        >
          <Feather name="x" size={20} color={palette.textSecondary} />
        </Pressable>

        <View style={styles.progressTitleCol}>
          <Text style={[styles.counterText, { color: palette.textPrimary }]}>
            Question {currentIdx + 1} of {total}
          </Text>
          <Text style={[styles.answeredMeta, { color: palette.textTertiary }]}>
            {answeredInTest}/{total} answered
          </Text>
        </View>

        <View style={styles.topRightActions}>
          <Pressable
            onPress={() => toggleFavorite(question.id)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remove from Favourites' : 'Save to Favourites'
            }
            style={styles.iconBtn}
          >
            <Feather
              name="bookmark"
              size={19}
              color={isFavorite ? palette.greenPrimary : palette.textTertiary}
            />
          </Pressable>
          <Pressable
            onPress={handleFinish}
            style={[
              styles.finishChip,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={[styles.finishChipText, { color: palette.textPrimary }]}>
              Finish
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Progress Track */}
      <View
        style={[
          styles.progressTrack,
          { backgroundColor: palette.surfaceSecondary },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${progressPct}%`,
              backgroundColor: palette.greenPrimary,
            },
          ]}
        />
      </View>

      {/* Question & Options */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.metaRow}>
          <View
            style={[styles.categoryPill, { backgroundColor: palette.greyPill }]}
          >
            <Text
              style={[styles.categoryText, { color: palette.textSecondary }]}
            >
              {question.category}
            </Text>
          </View>
          <Text style={[styles.numberText, { color: palette.textTertiary }]}>
            #{question.number}
          </Text>
        </View>

        <Text style={[styles.prompt, { color: palette.textPrimary }]}>
          {question.prompt}
        </Text>

        {imageSource && (
          <Image
            source={imageSource}
            resizeMode="contain"
            style={[
              styles.questionImage,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          />
        )}

        <View style={styles.optionsList}>
          {currentItem.optionOrder.map((origIdx, displayIdx) => {
            const optionText = question.choices[origIdx];
            const isSelected = currentItem.selectedOriginalIndex === origIdx;

            return (
              <Pressable
                key={`${question.id}-opt-${origIdx}`}
                onPress={() => selectTestAnswer(testId, currentIdx, origIdx)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.optionCard,
                  {
                    backgroundColor: isSelected
                      ? palette.greenSoft
                      : palette.surface,
                    borderColor: isSelected
                      ? palette.greenPrimary
                      : palette.border,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.letterBadge,
                    {
                      backgroundColor: isSelected
                        ? palette.greenPrimary
                        : palette.surfaceSecondary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.letterText,
                      {
                        color: isSelected ? '#FFFFFF' : palette.textSecondary,
                      },
                    ]}
                  >
                    {CHOICE_LETTERS[displayIdx] ?? String(displayIdx + 1)}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.optionText,
                    {
                      color: palette.textPrimary,
                      fontWeight: isSelected ? '600' : '400',
                    },
                  ]}
                >
                  {optionText}
                </Text>

                <Feather
                  name={isSelected ? 'check-circle' : 'circle'}
                  size={18}
                  color={
                    isSelected ? palette.greenPrimary : palette.greyMuted
                  }
                />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Previous / Next Question Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: palette.surface,
            borderTopColor: palette.separator,
          },
        ]}
      >
        <Pressable
          disabled={isFirst}
          onPress={() => setTestQuestionIndex(testId, currentIdx - 1)}
          style={[
            styles.prevButton,
            {
              backgroundColor: palette.surfaceSecondary,
              opacity: isFirst ? 0.4 : 1,
            },
          ]}
        >
          <Feather
            name="chevron-left"
            size={18}
            color={palette.textPrimary}
          />
          <Text style={[styles.prevText, { color: palette.textPrimary }]}>
            Previous
          </Text>
        </Pressable>

        <Pressable
          onPress={
            isLast
              ? handleFinish
              : () => setTestQuestionIndex(testId, currentIdx + 1)
          }
          style={({ pressed }) => [
            styles.nextButton,
            {
              backgroundColor: palette.greenPrimary,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={styles.nextText}>
            {isLast ? 'Submit Test' : 'Next Question'}
          </Text>
          <Feather
            name={isLast ? 'check' : 'chevron-right'}
            size={18}
            color="#FFFFFF"
          />
        </Pressable>
      </View>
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
  returnBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  returnBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  iconBtn: {
    padding: 4,
  },
  progressTitleCol: {
    alignItems: 'center',
  },
  counterText: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  answeredMeta: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  finishChip: {
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  finishChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryPill: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  numberText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  prompt: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '600',
    marginBottom: 16,
  },
  questionImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 13,
    gap: 11,
  },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  prevButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 13,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  prevText: {
    fontSize: 15,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 13,
    paddingVertical: 13,
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
