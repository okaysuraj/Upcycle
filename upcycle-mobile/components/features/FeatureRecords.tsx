import type { Dispatch, SetStateAction } from 'react';
import { View, Switch, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { Label, Control, Icon, Surface } from '../ui';
import type { useFeatureData } from '../../../shared/use-feature.mjs';
import {
  formatValue,
  getValue,
  permitted,
  visibleActions,
} from '../../../shared/feature-client.mjs';
import { Value, Nested } from './RecordValues';
import { layout, type } from '../../constants/design';

export default function FeatureRecords({
  state,
  rows,
  user,
  selected,
  setSelected,
}: {
  state: ReturnType<typeof useFeatureData>;
  rows: any[];
  user: any;
  selected: string[];
  setSelected: Dispatch<SetStateAction<string[]>>;
}) {
  const { feature, records, busy } = state;
  const { colors } = useTheme();
  const router = useRouter();
  if (!feature) return null;
  const milestone = (record: any) => {
    void state.run(
      {
        endpoint: '/goals/milestones/{id}',
        method: 'PATCH',
        roles: feature.roles,
        fields: [],
        body: { completed: !record.completed },
      },
      record
    );
  };
  if (feature.kind === 'metrics')
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {feature.columns.map((column) => (
          <Surface
            key={column.key}
            style={{ flexGrow: 1, flexBasis: '44%', minWidth: 140, gap: 14, padding: 20 }}
          >
            <Label style={[type.footnote, { color: colors.secondary }]}>{column.label}</Label>
            <Label
              selectable
              style={{
                fontSize: 28,
                lineHeight: 35,
                fontWeight: '700',
                letterSpacing: -0.9,
                fontVariant: ['tabular-nums'],
              }}
            >
              {getValue(records[0], column.key) == null
                ? '—'
                : formatValue(getValue(records[0], column.key))}
            </Label>
          </Surface>
        ))}
      </View>
    );
  if (!rows.length)
    return (
      <Surface style={{ alignItems: 'center', gap: 14, paddingVertical: 38 }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 22,
            backgroundColor: colors.tint,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 4,
          }}
        >
          <Icon
            name={records.length ? 'search-outline' : 'file-tray-outline'}
            size={29}
            color={colors.accent}
          />
        </View>
        <Label style={type.heading}>{records.length ? 'No matches found' : 'A fresh start'}</Label>
        <Label
          style={{
            color: colors.secondary,
            textAlign: 'center',
            maxWidth: 260,
            fontSize: 14,
            lineHeight: 22,
          }}
        >
          {records.length
            ? 'Try a different search to find what you’re looking for.'
            : feature.create && permitted(feature.create, user)
              ? 'Your records will appear here. Add your first one whenever you’re ready.'
              : 'There’s nothing here just yet. New records will appear here when they’re available.'}
        </Label>
        {feature.create && permitted(feature.create, user) && !records.length && (
          <Control
            title={feature.key === 'waste' ? 'Log your first deposit' : 'Add first record'}
            icon="add"
            primary
            onPress={() => {
              void state.openForm(feature.create!);
            }}
          />
        )}
      </Surface>
    );
  return (
    <View style={{ gap: 16 }}>
      {rows.map((record, index) => {
        const heading =
          record.title ||
          record.name ||
          record.location ||
          record.subject ||
          record.message ||
          record.badge?.name ||
          (feature.key === 'waste'
            ? `${formatValue(record.quantityKg)} kg deposit`
            : feature.title);
        const status = record.status || record.category;
        const actions = visibleActions(feature, record, user);
        const date = feature.key === 'events' && record.date ? new Date(record.date) : null;
        return (
          <Surface key={record.id || index} style={{ padding: 20, gap: 18 }}>
            <View style={[layout.row, { alignItems: 'flex-start' }]}>
              {date && !Number.isNaN(date.getTime()) && (
                <View
                  style={{
                    borderRadius: 14,
                    backgroundColor: colors.tint,
                    minWidth: 50,
                    paddingVertical: 8,
                    paddingHorizontal: 8,
                    alignItems: 'center',
                  }}
                >
                  <Label
                    style={[type.caption, { color: colors.accent, textTransform: 'uppercase' }]}
                  >
                    {date.toLocaleDateString(undefined, { month: 'short' })}
                  </Label>
                  <Label
                    style={{
                      color: colors.accent,
                      fontSize: 24,
                      fontWeight: '700',
                      lineHeight: 29,
                    }}
                  >
                    {date.getDate()}
                  </Label>
                </View>
              )}
              <View style={{ flex: 1, gap: 8 }}>
                <Label
                  accessibilityRole="header"
                  style={{ fontSize: 18, lineHeight: 25, fontWeight: '600', letterSpacing: -0.4 }}
                >
                  {heading}
                </Label>
                {!!status && (
                  <View
                    style={{
                      alignSelf: 'flex-start',
                      borderRadius: 7,
                      backgroundColor: colors.tint,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Label
                      style={[type.caption, { color: colors.accent, textTransform: 'capitalize' }]}
                    >
                      {String(status).toLowerCase().replaceAll('_', ' ')}
                    </Label>
                  </View>
                )}
              </View>
              {feature.batchAction && permitted(feature.batchAction, user) && (
                <Switch
                  accessibilityLabel={`Select ${heading}`}
                  value={selected.includes(record.id)}
                  trackColor={{ false: colors.elevated, true: colors.accent }}
                  onValueChange={(checked) =>
                    setSelected((previous) =>
                      checked ? [...previous, record.id] : previous.filter((id) => id !== record.id)
                    )
                  }
                />
              )}
            </View>
            <View>
              {feature.columns
                .filter(
                  (column) =>
                    !(
                      ['title', 'name'].includes(column.key) &&
                      getValue(record, column.key) === heading
                    )
                )
                .map((column, columnIndex, columns) => (
                  <View
                    key={column.key}
                    style={{
                      gap: 4,
                      paddingVertical: 10,
                      borderBottomWidth:
                        columnIndex === columns.length - 1 ? 0 : StyleSheet.hairlineWidth,
                      borderColor: colors.border,
                    }}
                  >
                    <Label style={[type.footnote, { color: colors.secondary }]}>
                      {column.label}
                    </Label>
                    <Value value={getValue(record, column.key)} />
                  </View>
                ))}
            </View>
            {feature.nested.map((name) => (
              <Nested
                key={name}
                name={name}
                value={record[name]}
                onMilestone={feature.milestoneActions ? milestone : undefined}
                busy={busy}
              />
            ))}
            {feature.map && record.latitude != null && record.longitude != null && (
              <Control
                title="Open location"
                icon="location-outline"
                onPress={() => {
                  void Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${record.latitude},${record.longitude}`
                  );
                }}
              />
            )}
            {feature.key === 'groups' && (
              <View style={{ gap: 8 }}>
                <Control
                  title="Open organization"
                  icon="people-outline"
                  onPress={() =>
                    router.push({
                      pathname: '/features/[feature]',
                      params: { feature: 'groups', id: record.id },
                    })
                  }
                />
                {record.members?.some((member: any) => member.userId === user?.id) && (
                  <Control
                    title="Open organization feed"
                    icon="chatbubbles-outline"
                    onPress={() =>
                      router.push({
                        pathname: '/features/[feature]',
                        params: { feature: 'posts', groupId: record.id },
                      })
                    }
                  />
                )}
              </View>
            )}
            {feature.kind === 'search' && (
              <Control
                title="Open record"
                icon="arrow-forward-outline"
                onPress={() =>
                  router.push({
                    pathname: '/features/[feature]',
                    params: { feature: record.feature, id: record.id },
                  })
                }
              />
            )}
            {((feature.edit && permitted(feature.edit, user)) || !!actions.length) && (
              <View style={{ gap: 8 }}>
                {feature.edit && permitted(feature.edit, user) && (
                  <Control
                    title={feature.kind === 'profile' ? 'Edit details' : 'Edit record'}
                    icon="create-outline"
                    disabled={busy}
                    onPress={() => {
                      void state.openForm(
                        feature.edit!,
                        record,
                        feature.kind === 'profile' ? 'Edit details' : 'Edit record'
                      );
                    }}
                  />
                )}
                {actions.map((action, actionIndex) => (
                  <Control
                    key={action.label}
                    title={action.label!}
                    primary={actionIndex === 0 && !action.confirm}
                    destructive={
                      action.confirm && /delete|deactivat|remove|cancel/i.test(action.label || '')
                    }
                    disabled={busy}
                    onPress={() => {
                      void state.run(action, record);
                    }}
                  />
                ))}
              </View>
            )}
          </Surface>
        );
      })}
    </View>
  );
}
