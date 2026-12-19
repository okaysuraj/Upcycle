import { useRef, useState, type ComponentProps } from 'react';
import {
  Animated,
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  type PressableProps,
  type TextProps,
  type TextInputProps,
  type ViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { useTheme } from '../context/ThemeContext';
import { layout, systemFont, type } from '../constants/design';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({
  name,
  size = 22,
  color,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const { colors } = useTheme();
  return (
    <Ionicons
      name={name}
      size={size}
      color={color || colors.text}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    />
  );
}

export function Label({ style, ...props }: TextProps) {
  const { colors } = useTheme();
  return (
    <Text {...props} style={[type.body, { fontFamily: systemFont, color: colors.text }, style]} />
  );
}

// Animated.Value springs re-target from their current position and velocity.
export function Touch({
  children,
  style,
  onPressIn,
  onPressOut,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { reducedMotion } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) => {
    if (reducedMotion) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, {
      toValue,
      stiffness: 550,
      damping: 47,
      mass: 1,
      useNativeDriver: true,
    }).start();
  };
  return (
    <Pressable
      {...props}
      aria-selected={props.accessibilityState?.selected}
      aria-checked={props.accessibilityState?.checked}
      aria-disabled={props.disabled || props.accessibilityState?.disabled}
      aria-expanded={props.accessibilityState?.expanded}
      aria-busy={props.accessibilityState?.busy}
      onPressIn={(event) => {
        spring(0.97);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        spring(1);
        onPressOut?.(event);
      }}
      style={({ pressed }) => [{ opacity: props.disabled ? 0.45 : pressed ? 0.74 : 1 }, style]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </Pressable>
  );
}

export function Control({
  title,
  onPress,
  disabled = false,
  primary = false,
  destructive = false,
  icon,
  quiet = false,
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  destructive?: boolean;
  icon?: IconName;
  quiet?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const foreground = destructive ? colors.danger : primary ? colors.onAccent : colors.accent;
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        {
          minHeight: quiet ? 44 : 50,
          borderRadius: 16,
          borderCurve: 'continuous',
          justifyContent: 'center',
          paddingHorizontal: quiet ? 8 : 18,
          paddingVertical: 12,
          backgroundColor: quiet
            ? 'transparent'
            : destructive
              ? colors.dangerTint
              : primary
                ? colors.accent
                : colors.tint,
        },
        style,
      ]}
    >
      <View
        style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}
      >
        {icon && <Icon name={icon} size={19} color={foreground} />}
        <Label
          style={{
            color: foreground,
            fontWeight: '600',
            fontSize: 15,
            lineHeight: 21,
            textAlign: 'center',
          }}
        >
          {title}
        </Label>
      </View>
    </Touch>
  );
}

export function IconButton({
  name,
  label,
  onPress,
  selected = false,
  disabled = false,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      style={{
        minWidth: 44,
        minHeight: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? colors.tint : colors.surface,
      }}
    >
      <Icon name={name} size={22} color={colors.accent} />
    </Touch>
  );
}

export function Material({ style, children, ...props }: ViewProps) {
  const { colors, isDark, reducedTransparency, highContrast } = useTheme();
  return (
    <View
      {...props}
      style={[
        {
          overflow: 'hidden',
          backgroundColor: reducedTransparency || highContrast ? colors.surface : colors.glass,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: highContrast ? colors.text : colors.border,
        },
        style,
      ]}
    >
      {!reducedTransparency && !highContrast && (
        <BlurView
          pointerEvents="none"
          intensity={65}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      )}
      {children}
    </View>
  );
}

export function Surface({ style, ...props }: ViewProps) {
  const { colors, highContrast } = useTheme();
  return (
    <View
      {...props}
      style={[
        layout.card,
        {
          backgroundColor: colors.surface,
          borderWidth: highContrast ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}
    />
  );
}

export function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[layout.between, { minHeight: 44 }]}>
      <Label accessibilityRole="header" style={[type.heading, { flex: 1 }]}>
        {title}
      </Label>
      {!!action && onPress && (
        <Touch
          accessibilityRole="button"
          onPress={onPress}
          hitSlop={8}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Label style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>{action}</Label>
        </Touch>
      )}
    </View>
  );
}

export function Notice({ message, error = false }: { message: string; error?: boolean }) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        gap: 10,
        padding: 16,
        borderRadius: 16,
        backgroundColor: error ? colors.dangerTint : colors.tint,
      }}
    >
      <Icon
        name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
        color={error ? colors.danger : colors.accent}
      />
      <Label
        style={{
          flex: 1,
          fontSize: 14,
          lineHeight: 21,
          color: error ? colors.danger : colors.accent,
        }}
      >
        {message}
      </Label>
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search',
  ...props
}: TextInputProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors.elevated,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 14,
      }}
    >
      <Icon name="search" size={19} color={colors.secondary} />
      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel || placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.secondary}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={[
          layout.input,
          { flex: 1, minWidth: 0, color: colors.text, fontFamily: systemFont },
          props.style,
        ]}
      />
      {!!value && (
        <Touch
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText?.('')}
          style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="close-circle" size={19} color={colors.secondary} />
        </Touch>
      )}
    </View>
  );
}

export function FieldInput({ style, onFocus, onBlur, ...props }: TextInputProps) {
  const { colors, highContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      placeholderTextColor={colors.secondary}
      selectionColor={colors.accent}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        layout.input,
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: focused ? colors.accent : highContrast ? colors.border : colors.surface,
          color: colors.text,
          fontFamily: systemFont,
        },
        style,
      ]}
    />
  );
}

export function GroupRow({
  title,
  subtitle,
  icon = 'leaf-outline',
  onPress,
  last = false,
  trailing,
  destructive = false,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  onPress: () => void;
  last?: boolean;
  trailing?: React.ReactNode;
  destructive?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Touch accessibilityRole="button" onPress={onPress} style={{ paddingLeft: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 60 }}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 11,
            backgroundColor: destructive ? colors.dangerTint : colors.tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={19} color={destructive ? colors.danger : colors.accent} />
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingVertical: 15,
            paddingRight: 16,
            borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
            borderColor: colors.border,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Label
              style={{
                fontSize: 15,
                fontWeight: '500',
                color: destructive ? colors.danger : colors.text,
              }}
            >
              {title}
            </Label>
            {!!subtitle && (
              <Label style={[type.footnote, { color: colors.secondary }]}>{subtitle}</Label>
            )}
          </View>
          {trailing || <Icon name="chevron-forward" size={16} color={colors.secondary} />}
        </View>
      </View>
    </Touch>
  );
}
