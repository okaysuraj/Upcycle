import { View, Switch } from 'react-native';
import { Field, initialValues } from '../../shared/feature-client.mjs';
import { Label, Control, FieldInput, Surface } from './ui';
import { useTheme } from '../context/ThemeContext';
export default function CollectionField({
  field,
  value = [],
  onChange,
}: {
  field: Field;
  value?: any[];
  onChange: (value: any[]) => void;
}) {
  const { colors } = useTheme();
  const update = (index: number, key: string, next: any) =>
    onChange(value.map((item, position) => (position === index ? { ...item, [key]: next } : item)));
  return (
    <View style={{ gap: 12 }}>
      {value.map((item, index) => (
        <Surface
          key={index}
          style={{
            gap: 12,
            backgroundColor: colors.elevated,
            padding: 16,
          }}
        >
          <Label style={{ fontSize: 12 }}>
            {field.label} {index + 1}
          </Label>
          {field.fields?.map((child) => (
            <View key={child.key} style={{ gap: 6 }}>
              <Label>
                {child.label}
                {child.required ? ' *' : ''}
              </Label>
              {child.type === 'collection' ? (
                <CollectionField
                  field={child}
                  value={item[child.key]}
                  onChange={(next) => update(index, child.key, next)}
                />
              ) : child.type === 'boolean' ? (
                <Switch
                  accessibilityLabel={child.label}
                  value={!!item[child.key]}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  onValueChange={(next) => update(index, child.key, next)}
                />
              ) : (
                <FieldInput
                  accessibilityLabel={child.label}
                  value={String(item[child.key] ?? '')}
                  onChangeText={(next) => update(index, child.key, next)}
                  autoCapitalize={child.type === 'url' ? 'none' : 'sentences'}
                />
              )}
            </View>
          ))}
          <Control
            title="Remove entry"
            destructive
            icon="remove-circle-outline"
            onPress={() => onChange(value.filter((_, position) => position !== index))}
          />
        </Surface>
      ))}
      <Control
        title={`Add ${field.label.toLowerCase()} entry`}
        icon="add"
        onPress={() =>
          onChange([
            ...value,
            initialValues({ fields: field.fields || [], endpoint: '', roles: [] }),
          ])
        }
      />
    </View>
  );
}
