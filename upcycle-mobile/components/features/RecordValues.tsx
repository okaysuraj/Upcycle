// Render stored values and nested details without changing the records.
import { View, Linking, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Label, Control } from '../ui';
import { formatValue } from '../../../shared/feature-client.mjs';

export function Value({ value }: { value: any }) {
  const { colors } = useTheme();
  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) &&
    !Number.isNaN(Date.parse(value))
  )
    return (
      <Label selectable>
        {new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
      </Label>
    );
  if (
    Array.isArray(value) &&
    value.length &&
    value.every((entry) => typeof entry === 'string' && /^https:\/\//i.test(entry))
  )
    return (
      <View style={{ gap: 10 }}>
        {value.map((url, index) => (
          <Value key={`${url}-${index}`} value={url} />
        ))}
      </View>
    );
  if (typeof value === 'string' && /^https?:\/\//i.test(value))
    return (
      <View style={{ gap: 8 }}>
        {/\.(jpe?g|png|webp|avif)(\?|$)/i.test(value) && (
          <Image
            source={{ uri: value }}
            accessibilityLabel="Saved image attachment"
            resizeMode="cover"
            style={{ width: '100%', aspectRatio: 1.6, borderRadius: 14 }}
          />
        )}
        <Label
          accessibilityRole="link"
          onPress={() => {
            void Linking.openURL(value);
          }}
          style={{ color: colors.accent, textDecorationLine: 'underline' }}
        >
          Open attachment
        </Label>
      </View>
    );
  return <Label selectable>{formatValue(value)}</Label>;
}
export function Nested({
  value,
  name,
  onMilestone,
  busy,
}: {
  value: any;
  name: string;
  onMilestone?: (item: any) => void;
  busy: boolean;
}) {
  const { colors } = useTheme();
  if (value === null || value === undefined) return null;
  const entries = Array.isArray(value) ? value : [value];
  return (
    <View
      style={{
        gap: 10,
        paddingTop: 14,
        borderTopWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Label style={{ fontWeight: '600', textTransform: 'capitalize' }}>{name}</Label>
      {entries.length === 0 ? (
        <Label style={{ color: colors.secondary }}>None recorded.</Label>
      ) : (
        entries.map((entry, index) => (
          <View
            key={entry?.id || index}
            style={{
              padding: 12,
              borderRadius: 14,
              backgroundColor: colors.elevated,
              gap: 10,
            }}
          >
            {typeof entry === 'object' && entry !== null ? (
              Object.entries(entry).map(([key, content]) => (
                <View key={key}>
                  <Label style={{ fontSize: 12, color: colors.secondary }}>
                    {key.replace(/([A-Z])/g, ' $1')}
                  </Label>
                  {typeof content === 'object' && content !== null ? (
                    <Nested value={content} name={key} busy={busy} />
                  ) : (
                    <Value value={content} />
                  )}
                </View>
              ))
            ) : (
              <Value value={entry} />
            )}
            {name === 'milestones' && entry?.id && onMilestone && (
              <Control
                title={entry.completed ? 'Reopen milestone' : 'Complete milestone'}
                disabled={busy}
                onPress={() => onMilestone(entry)}
              />
            )}
          </View>
        ))
      )}
    </View>
  );
}
