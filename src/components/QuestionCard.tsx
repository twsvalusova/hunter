import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getQuestionImage } from '../data/catalog';
import { useExam } from '../store/ExamContext';
import type { Question, QuestionStats } from '../types/exam';
import { getQuestionErrorRate, isQuestionAnswered } from '../utils/scoring';

interface QuestionCardProps {
  question: Question;
  stats?: QuestionStats;
  isFavorite: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleFavorite: () => void;
}

export function QuestionCard({
  question,
  stats,
  isFavorite,
  isExpanded,
  onToggleExpand,
  onToggleFavorite,
}: QuestionCardProps) {
  const { palette } = useExam();
  const answered = isQuestionAnswered(stats);
  const errorPct = Math.round(getQuestionErrorRate(stats) * 100);
  const imageSource = isExpanded ? getQuestionImage(question) : undefined;

  return (
    <Pressable
      onPress={onToggleExpand}
      accessibilityRole="button"
      accessibilityLabel={`Question ${question.number}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.metaLeft}>
          {/* Red dot = unanswered, Green dot = answered */}
          <View
            accessibilityLabel={answered ? 'Answered' : 'Unanswered'}
            style={[
              styles.statusDot,
              {
                backgroundColor: answered
                  ? palette.statusGreen
                  : palette.statusRed,
              },
            ]}
          />
          <Text style={[styles.qNumber, { color: palette.textSecondary }]}>
            #{question.number}
          </Text>
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: palette.greyPill },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.categoryText, { color: palette.textSecondary }]}
            >
              {question.category}
            </Text>
          </View>
          {question.hasImage && (
            <Feather
              name="image"
              size={13}
              color={palette.textTertiary}
              style={styles.inlineIcon}
            />
          )}
        </View>

        <View style={styles.metaRight}>
          {answered && (
            <Text
              style={[
                styles.errorText,
                {
                  color:
                    errorPct >= 50 ? palette.statusRed : palette.textTertiary,
                },
              ]}
            >
              {errorPct}% err
            </Text>
          )}
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavorite();
            }}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remove from Favourites' : 'Save to Favourites'
            }
            style={styles.favButton}
          >
            <Feather
              name="bookmark"
              size={18}
              color={isFavorite ? palette.greenPrimary : palette.textTertiary}
            />
          </Pressable>
          <Feather
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={palette.textTertiary}
          />
        </View>
      </View>

      <Text
        numberOfLines={isExpanded ? undefined : 3}
        style={[styles.prompt, { color: palette.textPrimary }]}
      >
        {question.prompt}
      </Text>

      {isExpanded && (
        <View style={styles.expandedSection}>
          {imageSource && (
            <Image
              source={imageSource}
              resizeMode="contain"
              style={[
                styles.questionImage,
                {
                  backgroundColor: palette.surfaceSecondary,
                  borderColor: palette.border,
                },
              ]}
            />
          )}

          <View style={styles.choicesList}>
            {question.choices.map((choice, idx) => {
              const isCorrect = idx === question.correctIndex;
              return (
                <View
                  key={`${question.id}-c-${idx}`}
                  style={[
                    styles.choiceRow,
                    {
                      backgroundColor: isCorrect
                        ? palette.greenSoft
                        : palette.surfaceSecondary,
                      borderColor: isCorrect
                        ? palette.greenPrimary
                        : 'transparent',
                    },
                  ]}
                >
                  <Feather
                    name={isCorrect ? 'check-circle' : 'circle'}
                    size={15}
                    color={
                      isCorrect ? palette.greenPrimary : palette.textTertiary
                    }
                    style={styles.choiceIcon}
                  />
                  <Text
                    style={[
                      styles.choiceText,
                      {
                        color: isCorrect
                          ? palette.textPrimary
                          : palette.textSecondary,
                        fontWeight: isCorrect ? '600' : '400',
                      },
                    ]}
                  >
                    {choice}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  qNumber: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  categoryBadge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    maxWidth: 130,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '500',
  },
  inlineIcon: {
    marginLeft: 2,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  favButton: {
    padding: 2,
  },
  prompt: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  },
  expandedSection: {
    marginTop: 12,
    gap: 10,
  },
  questionImage: {
    width: '100%',
    height: 185,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  choicesList: {
    gap: 7,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 8,
  },
  choiceIcon: {
    marginTop: 2,
  },
  choiceText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
  },
});
