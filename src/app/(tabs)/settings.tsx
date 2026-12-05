import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QUESTIONS } from '../../data/catalog';
import { useExam } from '../../store/ExamContext';

export default function SettingsScreen() {
  const {
    palette,
    themeMode,
    toggleLightMode,
    answeredCount,
    unansweredCount,
    highErrorCount,
    favoriteSet,
    completedTests,
    resetProgress,
  } = useExam();

  const isLightMode = themeMode === 'light';

  const handleReset = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' &&
        window.confirm(
          'Reset all answered statistics, favourites, and test history?'
        );
      if (ok) void resetProgress();
      return;
    }

    Alert.alert(
      'Reset Study Progress',
      'This will clear all answered questions, error rates, favourites, and test results.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => void resetProgress(),
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          Settings
        </Text>

        {/* Appearance Section */}
        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          APPEARANCE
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
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: palette.greenSoft },
                ]}
              >
                <Feather
                  name={isLightMode ? 'sun' : 'moon'}
                  size={17}
                  color={palette.greenPrimary}
                />
              </View>
              <View>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Light Mode
                </Text>
                <Text
                  style={[styles.rowSubtitle, { color: palette.textTertiary }]}
                >
                  {isLightMode
                    ? 'Light grey theme active'
                    : 'Dark grey theme active — switch to Light Mode'}
                </Text>
              </View>
            </View>
            <Switch
              value={isLightMode}
              onValueChange={toggleLightMode}
              trackColor={{
                false: palette.surfaceSecondary,
                true: palette.greenPrimary,
              }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Switch to Light Mode"
            />
          </View>
        </View>

        {/* Exam Passing Rules */}
        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          EXAM PASSING CRITERIA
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
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: palette.greyPill },
                ]}
              >
                <Feather
                  name="award"
                  size={17}
                  color={palette.textSecondary}
                />
              </View>
              <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                Minimum Overall Score
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: palette.greenPrimary }]}>
              80%
            </Text>
          </View>

          <View
            style={[styles.divider, { backgroundColor: palette.separator }]}
          />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: palette.greyPill },
                ]}
              >
                <Feather
                  name="layers"
                  size={17}
                  color={palette.textSecondary}
                />
              </View>
              <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                Minimum per Category
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: palette.greenPrimary }]}>
              50%
            </Text>
          </View>
        </View>

        {/* Study Summary */}
        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          STUDY SUMMARY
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
          <View style={styles.row}>
            <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
              Question Bank
            </Text>
            <Text style={[styles.rowValue, { color: palette.textSecondary }]}>
              {QUESTIONS.length.toLocaleString()}
            </Text>
          </View>
          <View
            style={[styles.divider, { backgroundColor: palette.separator }]}
          />
          <View style={styles.row}>
            <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
              Answered / Unanswered
            </Text>
            <Text style={[styles.rowValue, { color: palette.textSecondary }]}>
              {answeredCount} / {unansweredCount}
            </Text>
          </View>
          <View
            style={[styles.divider, { backgroundColor: palette.separator }]}
          />
          <View style={styles.row}>
            <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
              Questions ≥50% Error Rate
            </Text>
            <Text style={[styles.rowValue, { color: palette.textSecondary }]}>
              {highErrorCount}
            </Text>
          </View>
          <View
            style={[styles.divider, { backgroundColor: palette.separator }]}
          />
          <View style={styles.row}>
            <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
              Favourites & Completed Tests
            </Text>
            <Text style={[styles.rowValue, { color: palette.textSecondary }]}>
              {favoriteSet.size} saved · {completedTests.length} tests
            </Text>
          </View>
        </View>

        {/* Reset */}
        <Text style={[styles.sectionLabel, { color: palette.textTertiary }]}>
          DATA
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
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.row,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.rowLeft}>
              <Feather name="trash-2" size={17} color={palette.statusRed} />
              <Text style={[styles.rowTitle, { color: palette.statusRed }]}>
                Reset Progress & History
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 7,
    marginLeft: 12,
  },
  groupCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 20,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 14,
  },
});
