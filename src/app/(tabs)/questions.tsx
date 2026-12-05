import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components/EmptyState';
import { QuestionCard } from '../../components/QuestionCard';
import {
  CATEGORIES,
  normalizeSearchText,
  QUESTIONS,
  type CategoryMeta,
} from '../../data/catalog';
import { useExam } from '../../store/ExamContext';
import type { Question } from '../../types/exam';
import { isHighErrorQuestion, isQuestionAnswered } from '../../utils/scoring';

type BrowseFilter = 'all' | 'unanswered' | 'answered' | 'favorites' | 'high_error';

const FILTERS: { key: BrowseFilter; label: string }[] = [
  { key: 'all', label: 'Categories' },
  { key: 'unanswered', label: 'Unanswered' },
  { key: 'answered', label: 'Answered' },
  { key: 'favorites', label: 'Favourites' },
  { key: 'high_error', label: '≥50% Error' },
];

export default function QuestionsScreen() {
  const { palette, statsById, favoriteSet, toggleFavorite } = useExam();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BrowseFilter>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const normalizedQuery = normalizeSearchText(query);
  const showQuestionList = filter !== 'all' || normalizedQuery.length > 0;

  const categorySummaries = useMemo(() => {
    const answeredByCategory = new Map<string, number>();
    for (const q of QUESTIONS) {
      if (isQuestionAnswered(statsById[q.id])) {
        answeredByCategory.set(
          q.category,
          (answeredByCategory.get(q.category) ?? 0) + 1
        );
      }
    }
    return CATEGORIES.map((cat) => ({
      ...cat,
      answered: answeredByCategory.get(cat.name) ?? 0,
    }));
  }, [statsById]);

  const filteredQuestions = useMemo(() => {
    if (!showQuestionList) return [] as Question[];

    return QUESTIONS.filter((q) => {
      const st = statsById[q.id];
      if (filter === 'unanswered' && isQuestionAnswered(st)) return false;
      if (filter === 'answered' && !isQuestionAnswered(st)) return false;
      if (filter === 'favorites' && !favoriteSet.has(q.id)) return false;
      if (filter === 'high_error' && !isHighErrorQuestion(st)) return false;

      if (!normalizedQuery) return true;
      const numMatch =
        `#${q.number}` === normalizedQuery ||
        `${q.number}` === normalizedQuery ||
        `${q.id}` === normalizedQuery;
      if (numMatch) return true;

      if (normalizeSearchText(q.prompt).includes(normalizedQuery)) return true;
      if (normalizeSearchText(q.category).includes(normalizedQuery)) return true;
      return q.choices.some((c) =>
        normalizeSearchText(c).includes(normalizedQuery)
      );
    });
  }, [showQuestionList, filter, normalizedQuery, statsById, favoriteSet]);

  const renderCategoryItem = ({
    item,
  }: {
    item: CategoryMeta & { answered: number };
  }) => {
    const unanswered = item.count - item.answered;
    const progress = item.count === 0 ? 0 : item.answered / item.count;

    return (
      <Pressable
        onPress={() => router.push(`/category/${item.slug}`)}
        accessibilityRole="button"
        accessibilityLabel={`Open category ${item.name}`}
        style={({ pressed }) => [
          styles.categoryCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            opacity: pressed ? 0.86 : 1,
          },
        ]}
      >
        <View style={styles.categoryTopRow}>
          <View style={styles.categoryTitleWrap}>
            <Text style={[styles.categoryName, { color: palette.textPrimary }]}>
              {item.name}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.categorySubtitle, { color: palette.textTertiary }]}
            >
              {item.subtitle}
            </Text>
          </View>
          <View style={styles.categoryRight}>
            <Text
              style={[styles.categoryCount, { color: palette.textSecondary }]}
            >
              {item.count}
            </Text>
            <Feather
              name="chevron-right"
              size={18}
              color={palette.textTertiary}
            />
          </View>
        </View>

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
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: palette.greenPrimary,
              },
            ]}
          />
        </View>

        <View style={styles.dotLegendRow}>
          <View style={styles.dotPair}>
            <View
              style={[styles.dot, { backgroundColor: palette.statusGreen }]}
            />
            <Text style={[styles.dotText, { color: palette.textSecondary }]}>
              {item.answered} answered
            </Text>
          </View>
          <View style={styles.dotPair}>
            <View style={[styles.dot, { backgroundColor: palette.statusRed }]} />
            <Text style={[styles.dotText, { color: palette.textSecondary }]}>
              {unanswered} unanswered
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <View style={styles.topContainer}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          Questions
        </Text>

        {/* iOS-style Search Bar */}
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: palette.surfaceSecondary,
              borderColor: palette.border,
            },
          ]}
        >
          <Feather name="search" size={16} color={palette.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search questions, topics, #number..."
            placeholderTextColor={palette.textTertiary}
            returnKeyType="search"
            autoCorrect={false}
            style={[styles.searchInput, { color: palette.textPrimary }]}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Feather name="x-circle" size={16} color={palette.textTertiary} />
            </Pressable>
          )}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => {
                  setExpandedId(null);
                  setFilter(f.key);
                }}
                style={[
                  styles.chip,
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
                {f.key === 'unanswered' && (
                  <View
                    style={[
                      styles.chipDot,
                      {
                        backgroundColor: active
                          ? '#FFFFFF'
                          : palette.statusRed,
                      },
                    ]}
                  />
                )}
                {f.key === 'answered' && (
                  <View
                    style={[
                      styles.chipDot,
                      {
                        backgroundColor: active
                          ? '#FFFFFF'
                          : palette.statusGreen,
                      },
                    ]}
                  />
                )}
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active ? '#FFFFFF' : palette.textSecondary,
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {showQuestionList ? (
        <FlatList
          data={filteredQuestions}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          initialNumToRender={12}
          maxToRenderPerBatch={15}
          windowSize={7}
          ListHeaderComponent={
            <Text style={[styles.resultCounter, { color: palette.textTertiary }]}>
              {filteredQuestions.length}{' '}
              {filteredQuestions.length === 1 ? 'question' : 'questions'}
            </Text>
          }
          renderItem={({ item }) => (
            <QuestionCard
              question={item}
              stats={statsById[item.id]}
              isFavorite={favoriteSet.has(item.id)}
              isExpanded={expandedId === item.id}
              onToggleExpand={() =>
                setExpandedId((cur) => (cur === item.id ? null : item.id))
              }
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="No matching questions"
              subtitle="Try a different search keyword or switch filters above."
            />
          }
        />
      ) : (
        <FlatList
          data={categorySummaries}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.legendBanner}>
              <Text
                style={[styles.sectionHeader, { color: palette.textSecondary }]}
              >
                TOPICS & CATEGORIES ({CATEGORIES.length})
              </Text>
              <View style={styles.dotLegendRow}>
                <View style={styles.dotPair}>
                  <View
                    style={[styles.dot, { backgroundColor: palette.statusRed }]}
                  />
                  <Text
                    style={[styles.dotText, { color: palette.textTertiary }]}
                  >
                    Unanswered
                  </Text>
                </View>
                <View style={styles.dotPair}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: palette.statusGreen },
                    ]}
                  />
                  <Text
                    style={[styles.dotText, { color: palette.textTertiary }]}
                  >
                    Answered
                  </Text>
                </View>
              </View>
            </View>
          }
          renderItem={renderCategoryItem}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  chipsScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  legendBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  resultCounter: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 2,
  },
  categoryCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
  },
  categoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryTitleWrap: {
    flex: 1,
    paddingRight: 10,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  categorySubtitle: {
    fontSize: 12,
  },
  categoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryCount: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 9,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  dotLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  dotPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotText: {
    fontSize: 12,
  },
});
