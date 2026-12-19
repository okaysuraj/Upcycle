import { Stack } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function ScreenStack() {
  const { colors, reducedMotion } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: reducedMotion ? 'none' : 'default',
      }}
    />
  );
}
