import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Label,
  Control,
  Icon,
  Surface,
  SectionHeading,
  GroupRow,
  Touch,
  type IconName,
} from './ui';
import { formatValue, getFeature, permitted } from '../../shared/feature-client.mjs';
import { layout, type } from '../constants/design';

export default function OverviewContent({ summary }: { summary: Record<string, any> }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const go = (feature: string, create = false) =>
    router.navigate({
      pathname: '/features/[feature]',
      params: { feature, ...(create ? { create: '1' } : {}) },
    });
  const number = (key: string) => (summary[key] == null ? '—' : formatValue(summary[key]));
  const canLog = permitted(getFeature('waste')?.create, user);
  const operational = ['STAFF', 'WASTE_STAFF', 'CAMPUS_ADMIN', 'ADMIN', 'PLATFORM_ADMIN'].includes(
    user?.role
  );
  const shortcuts: { title: string; icon: IconName; feature: string; create?: boolean }[] = [
    ...(canLog
      ? [{ title: 'Log waste', icon: 'add' as const, feature: 'waste', create: true }]
      : []),
    { title: 'Marketplace', icon: 'bag-handle-outline', feature: 'listings' },
    {
      title: operational ? 'Your tasks' : 'Your impact',
      icon: operational ? 'checkbox-outline' : 'stats-chart-outline',
      feature: operational ? 'tasks' : 'impact',
    },
  ];
  return (
    <>
      <Surface style={{ backgroundColor: colors.tint, padding: 24, gap: 24 }}>
        <View style={layout.between}>
          <View style={[layout.row, { gap: 7 }]}>
            <Icon name="leaf" size={16} color={colors.accent} />
            <Label style={[type.section, { color: colors.accent, letterSpacing: 0.9 }]}>
              {user?.campusId ? 'Campus footprint' : 'Workspace footprint'}
            </Label>
          </View>
          <Icon name="earth-outline" size={27} color={colors.accent} />
        </View>
        <View style={{ gap: 8 }}>
          <Label style={{ color: colors.accent, fontSize: 15, fontWeight: '500' }}>
            Waste logged
          </Label>
          <Label
            style={{
              fontSize: 52,
              lineHeight: 60,
              letterSpacing: -2.5,
              fontWeight: '700',
              color: colors.accent,
              fontVariant: ['tabular-nums'],
            }}
          >
            {number('wasteLoggedKg')}
            <Label style={{ fontSize: 22, fontWeight: '500', color: colors.accent }}> kg</Label>
          </Label>
          <Label style={{ color: colors.accent, fontSize: 14, lineHeight: 21 }}>
            Every small action adds up.
          </Label>
        </View>
        <View
          style={{
            borderTopWidth: 1,
            borderColor: colors.accent + '30',
            paddingTop: 16,
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <Icon name="cloud-outline" size={19} color={colors.accent} />
          <Label style={{ color: colors.accent, fontSize: 13, lineHeight: 20, flex: 1 }}>
            {number('estimatedWasteOffsetKg')} kg estimated waste offset
          </Label>
        </View>
      </Surface>

      <View style={{ gap: 10 }}>
        <SectionHeading title="Make a difference" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {shortcuts.map((item) => (
            <Touch
              key={item.feature}
              accessibilityRole="button"
              onPress={() => go(item.feature, item.create)}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                borderRadius: 22,
                paddingVertical: 20,
                paddingHorizontal: 6,
              }}
            >
              <View style={{ alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 16,
                    backgroundColor: colors.tint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name={item.icon} size={23} color={colors.accent} />
                </View>
                <Label
                  style={{ fontSize: 12, lineHeight: 18, fontWeight: '600', textAlign: 'center' }}
                >
                  {item.title}
                </Label>
              </View>
            </Touch>
          ))}
        </View>
      </View>

      <Surface style={[layout.between, { padding: 20 }]}>
        <View style={[layout.row, { flex: 1 }]}>
          <View
            style={{
              backgroundColor: colors.amberTint,
              width: 44,
              height: 44,
              borderRadius: 15,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="sparkles-outline" size={23} color={colors.amber} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Label style={{ fontSize: 23, fontWeight: '700', lineHeight: 29, letterSpacing: -0.7 }}>
              {number('points')}
            </Label>
            <Label style={[type.footnote, { color: colors.secondary }]}>Your points balance</Label>
          </View>
        </View>
        <Control title="Rewards" quiet onPress={() => go('rewards')} />
      </Surface>

      <View style={{ gap: 10 }}>
        <SectionHeading title="Resources at a glance" action="Details" onPress={() => go('esg')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {[
            {
              key: 'recordedEnergyKwh',
              label: 'Energy recorded',
              unit: 'kWh',
              icon: 'flash-outline' as const,
              color: colors.amber,
              background: colors.amberTint,
              feature: 'energy',
            },
            {
              key: 'recordedWaterGallons',
              label: 'Water recorded',
              unit: 'gal',
              icon: 'water-outline' as const,
              color: colors.blue,
              background: colors.blueTint,
              feature: 'water',
            },
          ].map((item) => (
            <Touch
              key={item.key}
              accessibilityRole="button"
              onPress={() => go(item.feature)}
              style={{
                flex: 1,
                minWidth: 130,
                backgroundColor: colors.surface,
                borderRadius: 22,
                padding: 18,
              }}
            >
              <View style={{ gap: 16 }}>
                <View style={layout.between}>
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      backgroundColor: item.background,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icon name={item.icon} size={19} color={item.color} />
                  </View>
                  <Icon name="arrow-up-right-box-outline" size={16} color={colors.secondary} />
                </View>
                <View style={{ gap: 4 }}>
                  <Label
                    style={{ fontSize: 25, lineHeight: 32, fontWeight: '600', letterSpacing: -0.8 }}
                  >
                    {number(item.key)}
                  </Label>
                  <Label style={[type.footnote, { color: colors.secondary }]}>
                    {item.label} · {item.unit}
                  </Label>
                </View>
              </View>
            </Touch>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <SectionHeading title="Better, together" />
        <Surface style={{ padding: 0, borderRadius: 22 }}>
          <GroupRow
            title="Campus events"
            subtitle="Find your next way to get involved"
            icon="calendar-outline"
            onPress={() => go('events')}
          />
          <GroupRow
            title="Community"
            subtitle="Connect with your campus"
            icon="people-outline"
            onPress={() => go('posts')}
          />
          <GroupRow
            title="Learning hub"
            subtitle="Build a little more know-how"
            icon="book-outline"
            last
            onPress={() => go('courses')}
          />
        </Surface>
      </View>
      <Touch
        accessibilityRole="button"
        onPress={() => go('notifications')}
        style={{ minHeight: 52 }}
      >
        <View style={[layout.between, { paddingHorizontal: 6 }]}>
          <View style={[layout.row, { flex: 1 }]}>
            <Icon name="notifications-outline" size={20} color={colors.secondary} />
            <Label style={{ fontSize: 14, color: colors.secondary }}>
              {summary.unreadNotifications == null
                ? 'Notifications'
                : `${number('unreadNotifications')} unread notification${summary.unreadNotifications === 1 ? '' : 's'}`}
            </Label>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.secondary} />
        </View>
      </Touch>
    </>
  );
}
