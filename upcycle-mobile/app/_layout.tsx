import { Stack, useRouter, useSegments, type ErrorBoundaryProps } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import '../global.css';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Label, Icon } from '../components/ui';
import { palette, type } from '../constants/design';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        backgroundColor: palette.light.canvas,
        gap: 16,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{ fontSize: 28, fontWeight: '700', color: palette.light.text, letterSpacing: -0.7 }}
      >
        This screen could not load
      </Text>
      <Text style={{ fontSize: 16, lineHeight: 24, color: palette.light.secondary }}>
        Refresh Upcycle to try again. Your saved records remain in the database.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          void retry();
        }}
        style={{
          minHeight: 52,
          borderRadius: 16,
          padding: 16,
          backgroundColor: palette.light.accent,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 16 }}>Reload Upcycle</Text>
      </Pressable>
    </View>
  );
}

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const { colors, reducedMotion } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isRoot = !segments[0];

    if (!user && !inAuthGroup && !isRoot) {
      router.replace('/(auth)/login');
    } else if (
      user &&
      (isRoot ||
        (inAuthGroup &&
          ['login', 'signup', 'welcome', 'choose-role', 'onboarding'].includes(
            String((segments as string[])[1])
          )) ||
        (segments[0] === '(admin)' && !['ADMIN', 'PLATFORM_ADMIN'].includes(user.role)) ||
        (segments[0] === '(staff)' &&
          !['ADMIN', 'PLATFORM_ADMIN', 'CAMPUS_ADMIN', 'WASTE_STAFF', 'STAFF'].includes(user.role)))
    ) {
      if (['PLATFORM_ADMIN', 'ADMIN'].includes(user.role)) {
        router.replace('/(admin)');
      } else if (['CAMPUS_ADMIN', 'WASTE_STAFF', 'STAFF'].includes(user.role)) {
        router.replace('/(staff)');
      } else if (user.role === 'VENDOR') {
        router.replace('/(vendor)');
      } else {
        router.replace('/(student)');
      }
    }
  }, [user, loading, segments, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.canvas,
          gap: 20,
        }}
      >
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 26,
            backgroundColor: colors.tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="leaf-outline" size={36} color={colors.accent} />
        </View>
        <Label style={type.title}>Upcycle</Label>
        <ActivityIndicator color={colors.accent} />
        <Label style={[type.footnote, { color: colors.secondary }]}>
          Getting your workspace ready…
        </Label>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: reducedMotion ? 'none' : 'default',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(admin)" />
      <Stack.Screen name="(staff)" />
      <Stack.Screen name="(student)" />
      <Stack.Screen name="(vendor)" />
      <Stack.Screen name="user" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootLayoutNav />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
