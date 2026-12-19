// Persist mobile appearance preferences and expose matching theme colors.
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'nativewind';
import { AccessibilityInfo, Platform } from 'react-native';
import { palette, type ThemeColors } from '../constants/design';

type Theme = 'light' | 'dark' | 'system';
const Context = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  colors: ThemeColors;
  isDark: boolean;
  reducedMotion: boolean;
  reducedTransparency: boolean;
  highContrast: boolean;
} | null>(null);
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [theme, setThemeState] = useState<Theme>('system');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [reducedTransparency, setReducedTransparency] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled()
      .then(setReducedMotion)
      .catch(() => {});
    const subscriptions = [
      AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion),
    ];
    if (Platform.OS === 'ios') {
      void AccessibilityInfo.isReduceTransparencyEnabled()
        .then(setReducedTransparency)
        .catch(() => {});
      subscriptions.push(
        AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReducedTransparency)
      );
      void AccessibilityInfo.isDarkerSystemColorsEnabled()
        .then(setHighContrast)
        .catch(() => {});
      subscriptions.push(
        AccessibilityInfo.addEventListener('darkerSystemColorsChanged', setHighContrast)
      );
    }
    if (Platform.OS === 'android') {
      void AccessibilityInfo.isHighTextContrastEnabled()
        .then(setHighContrast)
        .catch(() => {});
      subscriptions.push(
        AccessibilityInfo.addEventListener('highTextContrastChanged', setHighContrast)
      );
    }
    const media =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? ([
            [window.matchMedia('(prefers-reduced-motion: reduce)'), setReducedMotion],
            [window.matchMedia('(prefers-reduced-transparency: reduce)'), setReducedTransparency],
            [window.matchMedia('(prefers-contrast: more)'), setHighContrast],
          ] as const)
        : [];
    const cleanups = media.map(([query, update]) => {
      const sync = () => update(query.matches);
      sync();
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    });
    return () => {
      subscriptions.forEach((subscription) => subscription.remove());
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem('upcycle_theme')
      .then((saved) => {
        if (active && ['light', 'dark', 'system'].includes(saved || '')) {
          setThemeState(saved as Theme);
          setColorScheme(saved as Theme);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [setColorScheme]);
  const setTheme = async (value: Theme) => {
    await AsyncStorage.setItem('upcycle_theme', value);
    setThemeState(value);
    setColorScheme(value);
  };
  const isDark = colorScheme === 'dark';
  const baseColors = palette[isDark ? 'dark' : 'light'];
  const colors = highContrast
    ? { ...baseColors, secondary: baseColors.text, border: baseColors.secondary }
    : baseColors;
  return (
    <Context.Provider
      value={{ theme, setTheme, colors, isDark, reducedMotion, reducedTransparency, highContrast }}
    >
      {children}
    </Context.Provider>
  );
}
export function useTheme() {
  const value = useContext(Context);
  if (!value) throw new Error('Theme provider is required.');
  return value;
}
