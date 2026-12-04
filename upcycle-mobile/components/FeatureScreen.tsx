import { useEffect, useState } from 'react';
import { View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFeatureData } from '../../shared/use-feature.mjs';
import { filterRecords, permitted } from '../../shared/feature-client.mjs';
import { exportFeatureRecords } from '../utils/exportRecords';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import WorkspaceShell from './WorkspaceShell';
import { Label, Control, Icon, IconButton, Notice, SearchField, Surface, GroupRow } from './ui';
import Sheet from './Sheet';
import OverviewContent from './OverviewContent';
import FeatureRecords from './features/FeatureRecords';
import FeatureForm from './features/FeatureForm';
import BinScanner from './BinScanner';
import ProfilePhoto from './ProfilePhoto';
import { layout, type } from '../constants/design';

const descriptions: Record<string, string> = {
  waste: 'A record of the little things that add up.',
  events: 'Good things happen when we show up.',
  listings: 'Find something useful. Give something a second life.',
  impact: 'Your contribution, at a glance.',
  goals: 'Small steps toward a more sustainable campus.',
  profile: 'Your place in a better campus.',
  posts: 'Ideas, updates, and a little inspiration.',
  courses: 'A little knowledge goes a long way.',
  rewards: 'Explore what your points can do.',
  search: 'Find what you need across your workspace.',
};

export default function FeatureScreen({
  feature: suppliedKey,
  startCreate = false,
}: {
  feature?: string;
  startCreate?: boolean;
}) {
  const auth = useAuth();
  const params = useLocalSearchParams<{
    feature: string;
    id?: string;
    q?: string;
    groupId?: string;
    create?: string;
  }>();
  const key = suppliedKey || params.feature;
  const state = useFeatureData(
    key,
    auth,
    params.id,
    startCreate || params.create === '1',
    params.groupId
  );
  const { feature, records, loading, error, notice, busy } = state;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState(params.q || '');
  const [selected, setSelected] = useState<string[]>([]);
  const [scanId, setScanId] = useState('');
  const [exportError, setExportError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [tools, setTools] = useState(false);
  const [info, setInfo] = useState(false);
  useEffect(() => {
    setQuery(params.q || '');
    setSelected([]);
    setScanId('');
    setExportError('');
    setTools(false);
    setInfo(false);
  }, [key, params.q]);
  if (!feature)
    return (
      <WorkspaceShell activeFeature={key}>
        <View style={layout.page}>
          <Notice
            message="This feature could not be found. Browse your workspace to choose another screen."
            error
          />
        </View>
      </WorkspaceShell>
    );
  const rows = filterRecords(records, query, feature.columns).filter(
    (record) => feature.kind !== 'scan' || !scanId || record.id === scanId
  );
  const isOverview = key === 'overview';
  const title = isOverview ? `Hello, ${auth.user?.name?.split(' ')[0] || 'there'}.` : feature.title;
  const canCreate = feature.create && permitted(feature.create, auth.user);
  const toolbar = feature.toolbar.filter((action) => permitted(action, auth.user));
  const exportData = async (format: 'csv' | 'json' | 'pdf') => {
    if (exporting) return;
    setExporting(true);
    setExportError('');
    try {
      await exportFeatureRecords(feature, rows, format);
      setTools(false);
    } catch (cause: any) {
      setExportError(cause.message || 'The file could not be exported.');
    } finally {
      setExporting(false);
    }
  };
  return (
    <WorkspaceShell activeFeature={key}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              void state.reload();
            }}
            tintColor={colors.accent}
            progressViewOffset={64}
          />
        }
        contentContainerStyle={[layout.page, { paddingBottom: 118 + insets.bottom }]}
      >
        <View style={{ gap: 9 }}>
          <View style={layout.between}>
            <Label style={[type.section, { color: colors.secondary, flex: 1 }]}>
              {isOverview ? auth.user?.campus?.name || 'Your campus, connected' : feature.group}
            </Label>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {!!feature.note && (
                <IconButton
                  name="information"
                  label={`About ${feature.title.toLowerCase()}`}
                  onPress={() => setInfo(true)}
                />
              )}
              <IconButton
                name="ellipsis-horizontal"
                label="Screen actions"
                onPress={() => setTools(true)}
              />
            </View>
          </View>
          <Label accessibilityRole="header" style={type.largeTitle}>
            {title}
          </Label>
          <Label style={{ color: colors.secondary }}>
            {isOverview
              ? 'Let’s make a little difference today.'
              : descriptions[key] || 'Everything you need, thoughtfully organized.'}
          </Label>
          {!!canCreate && (
            <View style={{ alignSelf: 'flex-start', marginTop: 8 }}>
              <Control
                title={
                  key === 'waste'
                    ? 'Log waste'
                    : key === 'events'
                      ? 'Create event'
                      : key === 'listings'
                        ? 'Add listing'
                        : 'Add record'
                }
                icon="add"
                primary
                disabled={busy}
                onPress={() => {
                  void state.openForm(
                    feature.create!,
                    {},
                    key === 'waste'
                      ? 'Log waste'
                      : key === 'events'
                        ? 'Create event'
                        : key === 'listings'
                          ? 'Add listing'
                          : 'Add record'
                  );
                }}
              />
            </View>
          )}
        </View>
        <Notice message={error || exportError} error />
        <Notice message={notice} />
        {!!error && (
          <Control
            title="Try again"
            icon="refresh-outline"
            onPress={() => {
              void state.reload();
            }}
          />
        )}
        {feature.kind === 'scan' && !loading && !error && (
          <BinScanner records={records} onSelect={setScanId} />
        )}
        {!loading && !error && (
          <>
            {isOverview ? (
              <OverviewContent summary={records[0] || {}} />
            ) : (
              <>
                {key === 'profile' && <ProfilePhoto onSaved={state.reload} />}
                {feature.kind !== 'metrics' && feature.kind !== 'profile' && (
                  <SearchField
                    value={query}
                    onChangeText={setQuery}
                    placeholder={`Search ${feature.title.toLowerCase()}`}
                  />
                )}
                {!!toolbar.length && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {toolbar.map((action) => (
                      <Control
                        key={action.label}
                        title={action.label!}
                        disabled={busy}
                        onPress={() => {
                          void state.run(action);
                        }}
                      />
                    ))}
                  </View>
                )}
                {feature.batchAction && permitted(feature.batchAction, auth.user) && (
                  <Control
                    title={`${feature.batchAction.label} (${selected.length})`}
                    disabled={busy || !selected.length}
                    onPress={() => {
                      void state.runBatch(records.filter((record) => selected.includes(record.id)));
                    }}
                  />
                )}
                {feature.kind !== 'metrics' && (
                  <View style={layout.between}>
                    <Label style={[type.section, { color: colors.secondary }]}>
                      {params.id
                        ? 'Record details'
                        : feature.kind === 'profile'
                          ? 'Account details'
                          : `${rows.length} ${rows.length === 1 ? 'record' : 'records'}`}
                    </Label>
                    {loading && <ActivityIndicator size="small" color={colors.accent} />}
                  </View>
                )}
                <FeatureRecords
                  state={state}
                  rows={rows}
                  user={auth.user}
                  selected={selected}
                  setSelected={setSelected}
                />
              </>
            )}
          </>
        )}
        {loading && (
          <Surface style={{ alignItems: 'center', paddingVertical: 44, gap: 14 }}>
            <ActivityIndicator color={colors.accent} />
            <Label style={[type.footnote, { color: colors.secondary }]}>
              Updating your workspace…
            </Label>
          </Surface>
        )}
        {!loading && !error && (
          <View
            style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center' }}
          >
            <Icon name="arrow-down-outline" size={12} color={colors.secondary} />
            <Label style={[type.caption, { color: colors.secondary, fontWeight: '400' }]}>
              Pull down to refresh
            </Label>
          </View>
        )}
      </ScrollView>
      <FeatureForm state={state} />
      <Sheet
        visible={tools}
        onClose={() => setTools(false)}
        title="Screen actions"
        subtitle={feature.title}
        compact
        dismissible={!exporting}
      >
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 16, paddingBottom: 20 }}>
          <Surface style={{ padding: 0, borderRadius: 20 }}>
            <GroupRow
              title="Refresh records"
              icon="refresh-outline"
              last={!feature.export}
              onPress={() => {
                setTools(false);
                void state.reload();
              }}
            />
            {feature.export && (
              <>
                <GroupRow
                  title="Export spreadsheet"
                  subtitle="CSV file"
                  icon="grid-outline"
                  onPress={() => {
                    if (!exporting) void exportData('csv');
                  }}
                />
                <GroupRow
                  title="Export data"
                  subtitle="JSON file"
                  icon="code-slash-outline"
                  onPress={() => {
                    if (!exporting) void exportData('json');
                  }}
                />
                <GroupRow
                  title="Print or save PDF"
                  icon="document-text-outline"
                  last
                  onPress={() => {
                    if (!exporting) void exportData('pdf');
                  }}
                />
              </>
            )}
          </Surface>
          {exporting && (
            <View style={[layout.row, { justifyContent: 'center' }]}>
              <ActivityIndicator color={colors.accent} />
              <Label style={{ color: colors.secondary }}>Preparing your file…</Label>
            </View>
          )}
          <Notice message={exportError} error />
        </ScrollView>
      </Sheet>
      <Sheet
        visible={info}
        onClose={() => setInfo(false)}
        title={`About ${feature.title.toLowerCase()}`}
        compact
      >
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22 }}>
          <Surface style={{ gap: 14 }}>
            <Icon name="information-circle-outline" size={30} color={colors.accent} />
            <Label>{feature.note}</Label>
          </Surface>
        </ScrollView>
      </Sheet>
    </WorkspaceShell>
  );
}
