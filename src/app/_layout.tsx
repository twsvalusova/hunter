
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrameShell } from '../components/MobileFrameShell';
import { ExamProvider, useExam } from '../store/ExamContext';

function RootNavigator() {
  const { palette } = useExam();

  return (
    <MobileFrameShell>
      <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="new-test"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen name="test/[id]" />
        <Stack.Screen name="results/[id]" />
        <Stack.Screen name="category/[slug]" />
      </Stack>
    </MobileFrameShell>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ExamProvider>
        <RootNavigator />
      </ExamProvider>
    </SafeAreaProvider>
  );
}
