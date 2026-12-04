import { useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Label, Control, Notice, Surface } from '../ui';
import Sheet from '../Sheet';
import type { useFeatureData } from '../../../shared/use-feature.mjs';
import FeatureField from './FeatureField';
import { type } from '../../constants/design';

export default function FeatureForm({ state }: { state: ReturnType<typeof useFeatureData> }) {
  const { colors } = useTheme();
  const { form, values, options, formError, optionsLoading, busy } = state;
  const [uploadBusy, setUploadBusy] = useState(false);
  const destructive =
    !!form?.definition.confirm && /delete|deactivat|remove|cancel/i.test(form?.label || '');
  const title =
    form?.label === 'Add record'
      ? { waste: 'Log waste', events: 'Create event', listings: 'Add listing' }[
          state.feature?.key || ''
        ] || form.label
      : form?.label || 'Record';
  return (
    <Sheet
      visible={!!form}
      title={title}
      subtitle={
        form?.definition.confirm
          ? 'Review this action before continuing.'
          : 'Add the details below.'
      }
      dismissible={!busy && !uploadBusy}
      onClose={state.closeForm}
      footer={
        <View style={{ gap: 4 }}>
          <Control
            title={
              busy
                ? 'Saving…'
                : uploadBusy
                  ? 'Uploading…'
                  : form?.definition.confirm
                    ? form.label
                    : 'Save record'
            }
            primary={!destructive}
            destructive={destructive}
            disabled={busy || optionsLoading || uploadBusy}
            onPress={() => {
              void state.submit();
            }}
          />
          <Control title="Cancel" quiet disabled={busy || uploadBusy} onPress={state.closeForm} />
        </View>
      }
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 24, gap: 24 }}
      >
        {form?.definition.confirm && (
          <Surface>
            <Label>
              Confirm this action for the selected record. Review the details before continuing.
            </Label>
          </Surface>
        )}
        {form?.definition.fields.map((field) => (
          <View key={field.key} style={{ gap: 9 }}>
            <View
              style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 6 }}
            >
              <Label style={{ fontSize: 15, fontWeight: '600' }}>{field.label}</Label>
              {!field.required && (
                <Label style={[type.footnote, { color: colors.secondary }]}>Optional</Label>
              )}
            </View>
            <FeatureField
              field={field}
              value={values[field.key]}
              options={options[field.key]}
              onChange={(value) => state.updateValue(field.key, value)}
              onBusy={setUploadBusy}
            />
          </View>
        ))}
        {optionsLoading && (
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <ActivityIndicator color={colors.accent} />
            <Label style={{ color: colors.secondary }}>Loading your choices…</Label>
          </View>
        )}
        <Notice message={formError} error />
      </ScrollView>
    </Sheet>
  );
}
