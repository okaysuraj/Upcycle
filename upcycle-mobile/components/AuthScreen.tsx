import { useState } from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useAuthForm } from '../../shared/use-auth-form.mjs';
import { Label, Control, Icon, IconButton, Touch, FieldInput, Notice } from './ui';
import { layout, type } from '../constants/design';

export default function AuthScreen({ mode = 'login' }: { mode?: string }) {
  const auth = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, theme, setTheme, isDark } = useTheme();
  const [appearanceError, setAppearanceError] = useState('');
  const state = useAuthForm(mode, auth, params, () => router.replace('/features/overview'));
  const { screen, values, update, busy, error, notice, unverified, showPassword, setShowPassword } =
    state;
  const isLogin = mode === 'login';
  const title = isLogin
    ? 'Welcome back.'
    : mode === 'register'
      ? 'A better campus\nstarts with you.'
      : screen.title;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[layout.between, { paddingHorizontal: 24, paddingVertical: 8 }]}>
        <Touch
          accessibilityRole="button"
          accessibilityLabel="Upcycle welcome"
          onPress={() => router.push('/(auth)/welcome')}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <View style={[layout.row, { gap: 9 }]}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 11,
                backgroundColor: colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="leaf" size={19} color={colors.onAccent} />
            </View>
            <Label style={{ fontSize: 21, fontWeight: '700', letterSpacing: -0.7 }}>Upcycle</Label>
          </View>
        </Touch>
        <IconButton
          name={
            theme === 'system'
              ? 'phone-portrait-outline'
              : isDark
                ? 'moon-outline'
                : 'sunny-outline'
          }
          label={`Appearance: ${theme}. Change appearance`}
          onPress={() => {
            void setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light').catch(
              (cause) => setAppearanceError(cause.message)
            );
          }}
        />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 26,
            paddingTop: 32,
            paddingBottom: 24,
            justifyContent: 'center',
          }}
        >
          <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 28 }}>
            <View style={{ gap: 14 }}>
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 24,
                  backgroundColor: colors.tint,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 6,
                }}
              >
                <Icon
                  name={
                    ['forgot', 'reset'].includes(mode)
                      ? 'key-outline'
                      : mode === 'verify'
                        ? 'mail-open-outline'
                        : mode === 'mfa'
                          ? 'shield-checkmark-outline'
                          : 'leaf-outline'
                  }
                  size={33}
                  color={colors.accent}
                />
              </View>
              <Label style={[type.section, { color: colors.accent }]}>
                Small actions. Lasting impact.
              </Label>
              <Label
                accessibilityRole="header"
                style={[type.largeTitle, { fontSize: 36, lineHeight: 42 }]}
              >
                {title}
              </Label>
              <Label style={{ color: colors.secondary }}>
                {isLogin
                  ? 'Your campus. Your community. A little greener, together.'
                  : screen.description}
              </Label>
            </View>
            {!!screen.fields.length && (
              <View style={{ gap: 20 }}>
                {screen.fields.map((field: any) => (
                  <View key={field.key} style={{ gap: 8 }}>
                    <View style={layout.between}>
                      <Label style={{ flex: 1, fontSize: 14, fontWeight: '600' }}>
                        {field.label}
                      </Label>
                      {isLogin && field.type === 'password' && (
                        <Touch
                          accessibilityRole="button"
                          onPress={() => router.push('/(auth)/forgot-password')}
                          hitSlop={8}
                          style={{ minHeight: 44, justifyContent: 'center' }}
                        >
                          <Label style={{ fontSize: 13, fontWeight: '500', color: colors.accent }}>
                            Forgot password?
                          </Label>
                        </Touch>
                      )}
                    </View>
                    {field.type === 'select' ? (
                      <View
                        accessibilityRole="radiogroup"
                        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
                      >
                        {field.options.map((role: string) => {
                          const selected = values[field.key] === role;
                          return (
                            <Touch
                              key={role}
                              accessibilityRole="radio"
                              accessibilityLabel={role.toLowerCase()}
                              accessibilityState={{ checked: selected }}
                              onPress={() => update(field.key, role)}
                              style={{
                                flexGrow: 1,
                                flexBasis: '28%',
                                minHeight: 54,
                                borderRadius: 14,
                                paddingHorizontal: 8,
                                paddingVertical: 14,
                                borderWidth: 1,
                                borderColor: selected ? colors.accent : colors.surface,
                                backgroundColor: selected ? colors.tint : colors.surface,
                              }}
                            >
                              <Label
                                style={{
                                  textTransform: 'capitalize',
                                  textAlign: 'center',
                                  fontSize: 13,
                                  fontWeight: selected ? '600' : '400',
                                  color: selected ? colors.accent : colors.text,
                                }}
                              >
                                {role.toLowerCase().replaceAll('_', ' ')}
                              </Label>
                            </Touch>
                          );
                        })}
                      </View>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <FieldInput
                          accessibilityLabel={field.label}
                          style={{ flex: 1 }}
                          value={values[field.key]}
                          onChangeText={(value) => update(field.key, value)}
                          placeholder={
                            field.type === 'email'
                              ? 'you@campus.edu'
                              : field.key === 'name'
                                ? 'Your full name'
                                : undefined
                          }
                          secureTextEntry={field.type === 'password' && !showPassword}
                          autoCapitalize={field.key === 'name' ? 'words' : 'none'}
                          autoCorrect={false}
                          keyboardType={field.type === 'email' ? 'email-address' : 'default'}
                          autoComplete={
                            field.key === 'name'
                              ? 'name'
                              : field.type === 'email'
                                ? 'email'
                                : field.type === 'password'
                                  ? isLogin
                                    ? 'current-password'
                                    : 'new-password'
                                  : 'off'
                          }
                          returnKeyType={field.type === 'password' && isLogin ? 'go' : 'next'}
                          onSubmitEditing={
                            field.type === 'password' && isLogin
                              ? () => {
                                  if (!busy) void state.submit();
                                }
                              : undefined
                          }
                        />
                        {field.type === 'password' && (
                          <IconButton
                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                            label={showPassword ? 'Hide password' : 'Show password'}
                            onPress={() => setShowPassword(!showPassword)}
                          />
                        )}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
            <View style={{ gap: 14 }}>
              <Notice message={error || appearanceError} error />
              <Notice message={notice} />
              {screen.button && (
                <Control
                  title={busy ? 'Just a moment…' : screen.button}
                  primary
                  disabled={busy}
                  icon={busy ? undefined : 'arrow-forward-outline'}
                  onPress={() => {
                    void state.submit();
                  }}
                  style={{ minHeight: 56 }}
                />
              )}
              {unverified && (
                <Control
                  title="Resend verification link"
                  disabled={busy}
                  onPress={() => {
                    void state.submit(true);
                  }}
                />
              )}
              <View style={{ alignItems: 'center', gap: 4 }}>
                <Label style={[type.footnote, { color: colors.secondary }]}>
                  {isLogin
                    ? 'New to the community?'
                    : mode === 'register'
                      ? 'Already part of the community?'
                      : 'Find your way back to your campus.'}
                </Label>
                <Control
                  title={isLogin ? 'Create an account' : 'Sign in to Upcycle'}
                  quiet
                  onPress={() => router.push(isLogin ? '/(auth)/signup' : '/(auth)/login')}
                />
                {!isLogin && mode !== 'register' && (
                  <Control
                    title="Create an account"
                    quiet
                    onPress={() => router.push('/(auth)/signup')}
                  />
                )}
                {mode === 'reset' && (
                  <Control
                    title="Request a new reset link"
                    quiet
                    onPress={() => router.push('/(auth)/forgot-password')}
                  />
                )}
              </View>
            </View>
            <View style={{ gap: 10, paddingTop: 6 }}>
              <View style={{ height: 1, backgroundColor: colors.border }} />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <Control
                  title="Terms of service"
                  quiet
                  onPress={() => router.push('/(auth)/terms')}
                />
                <Control
                  title="Privacy policy"
                  quiet
                  onPress={() => router.push('/(auth)/privacy-policy')}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
