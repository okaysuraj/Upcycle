import { Platform, StyleSheet } from 'react-native';

// Keep the native visual language independent from the desktop workspace.
export const palette = {
  light: {
    canvas: '#F2F3F5',
    surface: '#FFFFFF',
    elevated: '#E9ECEF',
    border: '#DCE1DE',
    text: '#18251E',
    secondary: '#626E66',
    accent: '#246B4D',
    onAccent: '#FFFFFF',
    tint: '#E8F2EB',
    blue: '#356BA8',
    blueTint: '#EAF0F9',
    amber: '#95601E',
    amberTint: '#FAF0DD',
    danger: '#B32F3D',
    dangerTint: '#FBECEF',
    glass: 'rgba(255,255,255,0.85)',
  },
  dark: {
    canvas: '#101411',
    surface: '#1C231E',
    elevated: '#29312B',
    border: '#39453C',
    text: '#F1F5F1',
    secondary: '#A7B5AB',
    accent: '#8ED9AA',
    onAccent: '#102C1C',
    tint: '#243D2D',
    blue: '#A0C6F7',
    blueTint: '#253547',
    amber: '#EDC780',
    amberTint: '#3F3422',
    danger: '#FF9DA7',
    dangerTint: '#44262C',
    glass: 'rgba(28,35,30,0.88)',
  },
};

export type ThemeColors = { [K in keyof typeof palette.light]: string };
export const systemFont = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui',
});

export const type = StyleSheet.create({
  largeTitle: { fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -1.1 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.75 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.4 },
  body: { fontSize: 16, lineHeight: 23, letterSpacing: -0.15 },
  footnote: { fontSize: 13, lineHeight: 19, letterSpacing: 0.1 },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '600', letterSpacing: 0.2 },
  section: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
});

export const layout = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 82,
    paddingBottom: 126,
    gap: 28,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  card: { borderRadius: 24, borderCurve: 'continuous', padding: 20 },
  input: {
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    lineHeight: 23,
  },
});
