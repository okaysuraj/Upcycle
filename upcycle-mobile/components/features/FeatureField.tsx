import { View, Switch } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Label, Icon, Touch, FieldInput } from '../ui';
import type { Field } from '../../../shared/feature-client.mjs';
import { getValue } from '../../../shared/feature-client.mjs';
import CollectionField from '../CollectionField';
import AssetField from '../AssetField';
import { type } from '../../constants/design';

export default function FeatureField({
  field,
  value: currentValue,
  options = [],
  onChange,
  onBusy,
}: {
  field: Field;
  value: any;
  options?: any[];
  onChange: (value: any) => void;
  onBusy: (busy: boolean) => void;
}) {
  const { colors } = useTheme();
  if (field.type === 'asset')
    return <AssetField field={field} value={currentValue} onChange={onChange} onBusy={onBusy} />;
  if (field.type === 'collection')
    return <CollectionField field={field} value={currentValue} onChange={onChange} />;
  if (field.type === 'boolean')
    return (
      <Switch
        accessibilityLabel={field.label}
        value={!!currentValue}
        trackColor={{ false: colors.elevated, true: colors.accent }}
        onValueChange={onChange}
      />
    );
  if (field.type === 'select') {
    const choices = [
      ...(!field.required && !field.multiple ? [{ id: '', name: 'None' }] : []),
      ...(field.options || options),
    ];
    return (
      <View style={{ gap: 8 }}>
        {field.multiple && (
          <Label style={[type.footnote, { color: colors.secondary }]}>Choose all that apply.</Label>
        )}
        <View
          accessibilityRole={field.multiple ? undefined : 'radiogroup'}
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
        >
          {choices.map((option: any) => {
            const value =
              typeof option === 'string' ? option : getValue(option, field.valueKey || 'id');
            const label =
              typeof option === 'string'
                ? option.toLowerCase().replaceAll('_', ' ')
                : getValue(option, field.labelKey || 'name') ||
                  option.title ||
                  option.location ||
                  option.code ||
                  (value === '' ? 'None' : value);
            const checked = field.multiple
              ? (currentValue || []).includes(value)
              : currentValue === value;
            return (
              <Touch
                key={value}
                accessibilityRole={field.multiple ? 'checkbox' : 'radio'}
                accessibilityState={{ checked }}
                accessibilityLabel={String(label)}
                onPress={() =>
                  onChange(
                    field.multiple
                      ? checked
                        ? currentValue.filter((item: string) => item !== value)
                        : [...(currentValue || []), value]
                      : value
                  )
                }
                style={{
                  flexBasis: field.options ? '46%' : '100%',
                  flexGrow: 1,
                  padding: 14,
                  borderRadius: 15,
                  minHeight: 54,
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: checked ? colors.accent : colors.surface,
                  backgroundColor: checked ? colors.tint : colors.surface,
                }}
              >
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Label
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontWeight: checked ? '600' : '400',
                      textTransform: typeof option === 'string' ? 'capitalize' : undefined,
                    }}
                  >
                    {String(label)}
                  </Label>
                  <Icon
                    name={checked ? 'checkmark-circle' : 'ellipse-outline'}
                    size={21}
                    color={checked ? colors.accent : colors.secondary}
                  />
                </View>
              </Touch>
            );
          })}
        </View>
        {!choices.length && (
          <Label style={[type.footnote, { color: colors.secondary }]}>
            No saved choices are available yet.
          </Label>
        )}
      </View>
    );
  }
  return (
    <View style={{ gap: 7 }}>
      <FieldInput
        accessibilityLabel={field.label}
        value={String(currentValue ?? '')}
        onChangeText={onChange}
        keyboardType={
          ['number', 'integer'].includes(field.type)
            ? 'numbers-and-punctuation'
            : field.type === 'url'
              ? 'url'
              : 'default'
        }
        autoCapitalize={field.type === 'url' || field.type === 'json' ? 'none' : 'sentences'}
        autoCorrect={!['url', 'json'].includes(field.type)}
        multiline={['textarea', 'json'].includes(field.type)}
        style={
          ['textarea', 'json'].includes(field.type)
            ? { minHeight: 130, textAlignVertical: 'top' }
            : undefined
        }
        placeholder={
          field.type === 'datetime'
            ? 'YYYY-MM-DD HH:mm'
            : field.type === 'url'
              ? 'https://'
              : undefined
        }
      />
      {field.type === 'datetime' && (
        <Label style={[type.footnote, { color: colors.secondary }]}>
          Enter the date and time in your local time zone.
        </Label>
      )}
    </View>
  );
}
