import React from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useExam } from '../store/ExamContext';

/**
 * Ensures full-bleed mobile UX on iOS/Android devices and narrow windows,
 * while rendering a crisp 375 x 812 iOS-proportioned mobile frame when previewed
 * on wider desktop web viewports.
 */
export function MobileFrameShell({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { palette } = useExam();

  const shouldFrameOnWeb = Platform.OS === 'web' && width > 460;

  if (!shouldFrameOnWeb) {
    return (
      <View style={[styles.nativeRoot, { backgroundColor: palette.background }]}>
        {children}
      </View>
    );
  }

  const frameHeight = Math.min(812, Math.max(660, height - 32));

  return (
    <View
      style={[
        styles.webStage,
        {
          backgroundColor:
            palette.mode === 'light' ? '#E4E4EA' : '#0B0C0E',
        },
      ]}
    >
      <View
        style={[
          styles.phoneFrame,
          {
            width: 375,
            height: frameHeight,
            backgroundColor: palette.background,
            borderColor: palette.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeRoot: {
    flex: 1,
  },
  webStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  phoneFrame: {
    borderRadius: 38,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
  },
});
