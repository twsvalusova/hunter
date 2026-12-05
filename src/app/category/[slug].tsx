import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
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
  fromCategorySlug,
  normalizeSearchText,
  QUESTIONS,
} from '../../data/catalog';
import { useExam } from '../../store/ExamContext';
import { isHighErrorQuestion, isQuestionAnswered } from '../../utils/scoring';

type CatFilter = 'all' | 'unanswered' | 'answered' | 'favorites' | 'high_error';

const CAT_FILTERS: { key: CatFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unanswered', label: 'Unanswered' },
  { key: 'answered', label: 'Answered' },
  { key: 'favorites', label: 'Favourites' },
  { key: 'high_error', label: '≥50% Error' },
];

export default function CategoryDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const categoryName = fromCategorySlug(String(slug ?? ''));
  const { palette, statsById, favoriteSet, toggleFavorite, startCustomTest } =
    useExam();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatFilter>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const categoryQuestions = useMemo(
    () => QUESTIONS.filter((q) => q.category === categoryName),
    [categoryName]
  );

  const normalizedQuery = normalizeSearchText(query);

  const filteredQuestions = useMemo(() => {
    return categoryQuestions.filter((q) => {
      const st = statsById[q.id];
      if (filter === 'unanswered' && isQuestionAnswered(st)) return false;
      if (filter === 'answered' && !isQuestionAnswered(st)) return false;
      if (filter === 'favorites' && !favoriteSet.has(q.id)) return false;
      if (filter === 'high_error' && !isHighErrorQuestion(st)) return false;

      if (!normalizedQuery) return true;
      if (`#${q.number}` === normalizedQuery || `${q.number}` === normalizedQuery) {
        return true;
      }
      if (normalizeSearchText(q.prompt).includes(normalizedQuery)) return true;
      return q.choices.some((c) =>
        normalizeSearchText(c).includes(normalizedQuery)
      );
    });
  }, [categoryQuestions, filter, normalizedQuery, statsById, favoriteSet]);

  const handlePracticeCategory = () => {
    const session = startCustomTest({
      filterMode: 'all',
      categories: [categoryName],
      count: Math.min(20, categoryQuestions.length),
      title: categoryName,
    });
    if (session) {
      router.push(`/test/${session.id}`);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <View
        style={[
          styles.navBar,
          { borderBottomColor: palette.separator },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Back to Questions"
          style={styles.backBtn}
        >
          <Feather name="chevron-left" size={22} color={palette.greenPrimary} />
          <Text style={[styles.backText, { color: palette.greenPrimary }]}>
            Questions
          </Text>
        </Pressable>

        <Pressable
          onPress={handlePracticeCategory}
          style={[
            styles.practicePill,
            { backgroundColor: palette.greenPrimary },
          ]}
        >
          <Feather name="play" size={12} color="#FFFFFF" />
          <Text style={styles.practicePillText}>Test 20</Text>
        </Pressable>
      </View>

      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          {categoryName}
        </Text>
        <Text style={[styles.subtitle, { color: palette.textTertiary }]}>
          {categoryQuestions.length} questions in topic
        </Text>

        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: palette.surfaceSecondary,
              borderColor: palette.border,
            },
          ]}
        >
          <Feather name="search" size={15} color={palette.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search in category..."
            placeholderTextColor={palette.textTertiary}
            autoCorrect={false}
            style={[styles.searchInput, { color: palette.textPrimary }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Feather name="x-circle" size={15} color={palette.textTertiary} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {CAT_FILTERS.map((f) => {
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
                        backgroundColor: active ? '#FFFFFF' : palette.statusRed,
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
                    { color: active ? '#FFFFFF' : palette.textSecondary },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredQuestions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        initialNumToRender={12}
        maxToRenderPerBatch={15}
        windowSize={7}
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
            icon="filter"
            title="No questions match"
            subtitle="Change the search query or status filter above."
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
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
  },
  practicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  practicePillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    height: 38,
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
});
