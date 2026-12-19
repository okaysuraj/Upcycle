import { useState } from 'react';
import { View, ScrollView, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { catalog, permitted } from '../lib/feature-client.mjs';
import {
  Label,
  Control,
  Icon,
  IconButton,
  Material,
  Surface,
  GroupRow,
  SearchField,
  Touch,
  Notice,
  type IconName,
} from './ui';
import Sheet from './Sheet';
import { layout, type } from '../constants/design';

export { Label, Control } from './ui';

export const featureIcons: Record<string, IconName> = {
  overview: 'grid-outline',
  waste: 'leaf-outline',
  events: 'calendar-outline',
  profile: 'person-outline',
  impact: 'stats-chart-outline',
  listings: 'bag-handle-outline',
  goals: 'flag-outline',
  energy: 'flash-outline',
  water: 'water-outline',
  carbon: 'cloud-outline',
  esg: 'earth-outline',
  reports: 'document-text-outline',
  comparison: 'bar-chart-outline',
  campuses: 'school-outline',
  buildings: 'business-outline',
  bins: 'trash-outline',
  tasks: 'checkbox-outline',
  dispatches: 'navigate-outline',
  vehicles: 'car-outline',
  directory: 'people-outline',
  insights: 'bulb-outline',
  scan: 'scan-outline',
  resources: 'cube-outline',
  plants: 'flower-outline',
  harvests: 'nutrition-outline',
  shifts: 'time-outline',
  groups: 'people-circle-outline',
  posts: 'chatbubbles-outline',
  courses: 'book-outline',
  badges: 'ribbon-outline',
  leaderboard: 'podium-outline',
  rewards: 'gift-outline',
  notifications: 'notifications-outline',
  support: 'help-buoy-outline',
  privacy: 'shield-checkmark-outline',
  preferences: 'options-outline',
  integrations: 'link-outline',
  users: 'people-outline',
  health: 'pulse-outline',
  audit: 'list-outline',
  terms: 'document-text-outline',
  'privacy-policy': 'lock-closed-outline',
  faq: 'help-circle-outline',
};

const tabs: { key: string; label: string; icon: IconName; activeIcon: IconName }[] = [
  { key: 'overview', label: 'Overview', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'waste', label: 'Waste', icon: 'leaf-outline', activeIcon: 'leaf' },
  { key: 'events', label: 'Events', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'profile', label: 'You', icon: 'person-outline', activeIcon: 'person' },
];

export default function WorkspaceShell({
  children,
  activeFeature = 'overview',
}: {
  children: React.ReactNode;
  activeFeature?: string;
}) {
  const { colors, theme, setTheme, isDark } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [menu, setMenu] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const available = catalog.filter(
    (feature) =>
      permitted(feature, user) &&
      feature.key !== 'deactivate' &&
      `${feature.title} ${feature.group}`.toLowerCase().includes(menuQuery.toLowerCase())
  );
  const navigate = (key: string) => {
    setMenu(false);
    if (key !== activeFeature)
      router.navigate({ pathname: '/features/[feature]', params: { feature: key } });
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={{ flex: 1, paddingTop: insets.top }}>{children}</View>
      <View pointerEvents="box-none" style={[styles.header, { top: insets.top + 8 }]}>
        <Touch
          accessibilityRole="button"
          accessibilityLabel="Open overview"
          onPress={() => navigate('overview')}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <View style={layout.row}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 11,
                backgroundColor: colors.accent,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Icon name="leaf" size={19} color={colors.onAccent} />
            </View>
            <Label style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.6 }}>Upcycle</Label>
          </View>
        </Touch>
        <Material style={{ borderRadius: 25, flexDirection: 'row', padding: 3, gap: 2 }}>
          <IconButton
            name="search-outline"
            label="Search workspace"
            onPress={() => navigate('search')}
          />
          <IconButton
            name="notifications-outline"
            label="Notifications"
            onPress={() => navigate('notifications')}
          />
          <IconButton
            name="apps-outline"
            label="Browse workspace"
            onPress={() => {
              setMenuQuery('');
              setMenu(true);
            }}
          />
        </Material>
      </View>
      <View
        pointerEvents="box-none"
        style={[styles.tabPosition, { bottom: Math.max(insets.bottom, 12) }]}
      >
        <Material style={styles.tabs}>
          {tabs.map((tab) => {
            const selected = activeFeature === tab.key;
            return (
              <Touch
                key={tab.key}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => navigate(tab.key)}
                style={{
                  flex: 1,
                  minHeight: 58,
                  borderRadius: 24,
                  justifyContent: 'center',
                  backgroundColor: selected ? colors.tint : 'transparent',
                  paddingVertical: 7,
                }}
              >
                <View style={{ alignItems: 'center', gap: 3 }}>
                  <Icon
                    name={selected ? tab.activeIcon : tab.icon}
                    size={22}
                    color={selected ? colors.accent : colors.secondary}
                  />
                  <Label
                    style={{
                      fontSize: 10,
                      lineHeight: 15,
                      fontWeight: selected ? '700' : '500',
                      color: selected ? colors.accent : colors.secondary,
                    }}
                  >
                    {tab.label}
                  </Label>
                </View>
              </Touch>
            );
          })}
        </Material>
      </View>
      <Sheet
        visible={menu}
        onClose={() => setMenu(false)}
        title="Your workspace"
        subtitle="Everything you need, in one place."
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 20, gap: 24 }}
        >
          <SearchField
            accessibilityLabel="Find a workspace feature"
            placeholder="Find a feature"
            value={menuQuery}
            onChangeText={setMenuQuery}
          />
          {!menuQuery && (
            <>
              <Surface style={[layout.row, { padding: 16 }]}>
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    backgroundColor: colors.tint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Label style={{ color: colors.accent, fontSize: 20, fontWeight: '600' }}>
                    {(user?.name || 'U').slice(0, 1).toUpperCase()}
                  </Label>
                </View>
                <View style={{ flex: 1 }}>
                  <Label style={{ fontWeight: '600' }}>{user?.name || 'Your account'}</Label>
                  <Label
                    style={[
                      type.footnote,
                      { color: colors.secondary, textTransform: 'capitalize' },
                    ]}
                  >
                    {user?.role?.toLowerCase().replaceAll('_', ' ') || 'Campus workspace'}
                  </Label>
                </View>
              </Surface>
              <View style={{ gap: 10 }}>
                <Label style={[type.section, { color: colors.secondary }]}>Appearance</Label>
                <View
                  accessibilityRole="radiogroup"
                  style={{
                    flexDirection: 'row',
                    borderRadius: 15,
                    padding: 4,
                    backgroundColor: colors.elevated,
                  }}
                >
                  {(['light', 'dark', 'system'] as const).map((value) => (
                    <Touch
                      key={value}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: value === theme }}
                      onPress={() => {
                        void setTheme(value).catch((cause) => setError(cause.message));
                      }}
                      style={{
                        flex: 1,
                        minHeight: 44,
                        justifyContent: 'center',
                        borderRadius: 12,
                        backgroundColor: value === theme ? colors.surface : 'transparent',
                      }}
                    >
                      <Label
                        style={{
                          textAlign: 'center',
                          fontSize: 14,
                          fontWeight: value === theme ? '600' : '400',
                          textTransform: 'capitalize',
                        }}
                      >
                        {value}
                      </Label>
                    </Touch>
                  ))}
                </View>
              </View>
            </>
          )}
          <Notice message={error} error />
          {Array.from(new Set(available.map((feature) => feature.group))).map((group) => {
            const features = available.filter((feature) => feature.group === group);
            return (
              <View key={group} style={{ gap: 8 }}>
                <Label style={[type.section, { color: colors.secondary, paddingLeft: 6 }]}>
                  {group}
                </Label>
                <Surface style={{ padding: 0, borderRadius: 20 }}>
                  {features.map((feature, index) => (
                    <GroupRow
                      key={feature.key}
                      title={feature.title}
                      icon={featureIcons[feature.key] || 'ellipse-outline'}
                      last={index === features.length - 1}
                      onPress={() => navigate(feature.key)}
                      trailing={
                        feature.key === activeFeature ? (
                          <Icon name="checkmark" size={19} color={colors.accent} />
                        ) : undefined
                      }
                    />
                  ))}
                </Surface>
              </View>
            );
          })}
          {!available.length && (
            <Label style={{ color: colors.secondary, textAlign: 'center', padding: 20 }}>
              No features match “{menuQuery}”.
            </Label>
          )}
          {!menuQuery && (
            <>
              <View style={{ gap: 8 }}>
                <Label style={[type.section, { color: colors.secondary, paddingLeft: 6 }]}>
                  Account
                </Label>
                <Surface style={{ padding: 0, borderRadius: 20 }}>
                  {user?.role === 'VENDOR' && (
                    <GroupRow
                      title="Vendor documents"
                      icon="document-attach-outline"
                      onPress={() => {
                        setMenu(false);
                        router.push('/(auth)/kyc-verification');
                      }}
                    />
                  )}
                  <GroupRow
                    title="Reset password"
                    icon="key-outline"
                    onPress={() => {
                      setMenu(false);
                      router.push('/(auth)/forgot-password');
                    }}
                  />
                  <GroupRow
                    title="Deactivate account"
                    icon="person-remove-outline"
                    destructive
                    last
                    onPress={() => {
                      setMenu(false);
                      router.push('/user/account-deactivation');
                    }}
                  />
                </Surface>
              </View>
              <Control
                title={signingOut ? 'Signing out…' : 'Sign out'}
                icon="log-out-outline"
                disabled={signingOut}
                onPress={() => {
                  setSigningOut(true);
                  void logout()
                    .then(() => {
                      setMenu(false);
                      router.replace('/(auth)/login');
                    })
                    .catch((cause) => setError(cause.message))
                    .finally(() => setSigningOut(false));
                }}
              />
              <Label style={[type.caption, { color: colors.secondary, textAlign: 'center' }]}>
                Small actions. A better campus.
              </Label>
            </>
          )}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 22,
    right: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabPosition: { position: 'absolute', left: 18, right: 18, alignItems: 'center' },
  tabs: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    borderRadius: 32,
    borderCurve: 'continuous',
    padding: 6,
    shadowColor: '#10271A',
    shadowOpacity: 0.12,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
});
