import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Label, IconButton } from './ui';
import { type } from '../constants/design';

export default function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  compact = false,
  dismissible = true,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  compact?: boolean;
  dismissible?: boolean;
}) {
  const { colors, reducedMotion } = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetHeight = Math.min(height - insets.top - 16, height * (compact ? 0.66 : 0.91));
  const [mounted, setMounted] = useState(visible);
  const y = useRef(new Animated.Value(height)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const position = useRef(height);
  const grabOffset = useRef(0);
  const mountedRef = useRef(visible);
  const previousVisible = useRef(visible);
  const closing = useRef<{ notify: boolean; velocity: number } | null>(null);
  const closeRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);
  const lastContent = useRef({ title, subtitle, children, footer });
  closeRef.current = onClose;
  dismissibleRef.current = dismissible;
  if (visible) lastContent.current = { title, subtitle, children, footer };
  const content = lastContent.current;

  useEffect(() => {
    const listener = y.addListener(({ value }) => {
      position.current = value;
    });
    return () => {
      y.removeListener(listener);
      y.stopAnimation();
      opacity.stopAnimation();
    };
  }, [y, opacity]);

  const settle = useCallback(
    (target: number, velocity = 0, complete?: () => void) => {
      Animated.spring(y, {
        toValue: target,
        velocity,
        stiffness: 420,
        damping: velocity ? 34 : 41,
        mass: 1,
        overshootClamping: target !== 0,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) complete?.();
      });
    },
    [y]
  );

  const animateClose = useCallback(
    (notify: boolean, velocity = 0) => {
      closing.current = { notify, velocity };
      const done = () => {
        closing.current = null;
        mountedRef.current = false;
        setMounted(false);
        y.setValue(height);
        if (notify) closeRef.current();
      };
      if (reducedMotion) {
        Animated.timing(opacity, { toValue: 0, duration: 120, useNativeDriver: true }).start(
          ({ finished }) => {
            if (finished) done();
          }
        );
      } else settle(height, velocity, done);
    },
    [height, opacity, reducedMotion, settle, y]
  );

  const dismiss = useCallback(
    (velocity = 0) => {
      if (dismissibleRef.current) animateClose(true, velocity);
    },
    [animateClose]
  );

  useEffect(() => {
    const newlyOpened = visible && !previousVisible.current;
    previousVisible.current = visible;
    if (newlyOpened) closing.current = null;
    if (visible) {
      if (closing.current) {
        animateClose(closing.current.notify, closing.current.velocity);
        return;
      }
      mountedRef.current = true;
      setMounted(true);
      if (reducedMotion) {
        y.setValue(0);
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
      } else {
        opacity.setValue(1);
        settle(0);
      }
    } else if (mountedRef.current) animateClose(false);
  }, [visible, reducedMotion, opacity, y, settle, animateClose]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !reducedMotion && dismissibleRef.current,
        onMoveShouldSetPanResponder: (_, gesture) =>
          !reducedMotion && dismissibleRef.current && Math.abs(gesture.dy) > 8,
        onPanResponderGrant: () => {
          closing.current = null;
          grabOffset.current = position.current;
          y.stopAnimation((current) => {
            grabOffset.current = current;
          });
        },
        onPanResponderMove: (_, gesture) => {
          const next = grabOffset.current + gesture.dy;
          const resisted =
            next >= 0 ? next : (next * sheetHeight * 0.2) / (sheetHeight + Math.abs(next) * 0.2);
          position.current = resisted;
          y.setValue(resisted);
        },
        onPanResponderRelease: (_, gesture) => {
          const velocity = gesture.vy * 1000;
          const projected = position.current + ((velocity / 1000) * 0.998) / (1 - 0.998);
          if (projected > sheetHeight * 0.4 && velocity >= -100) dismiss(velocity);
          else settle(0, velocity);
        },
        onPanResponderTerminate: () => settle(0),
      }),
    [reducedMotion, y, sheetHeight, settle, dismiss]
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => dismiss()}
    >
      <View style={styles.root}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: '#07170E',
              opacity: reducedMotion
                ? Animated.multiply(opacity, 0.4)
                : y.interpolate({
                    inputRange: [0, height],
                    outputRange: [0.4, 0],
                    extrapolate: 'clamp',
                  }),
            },
          ]}
        >
          <Pressable
            accessibilityLabel="Dismiss sheet"
            accessibilityRole="button"
            disabled={!dismissible}
            onPress={() => dismiss()}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <KeyboardAvoidingView
          pointerEvents="box-none"
          style={styles.root}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Animated.View
            accessibilityViewIsModal
            onAccessibilityEscape={() => dismiss()}
            style={[
              styles.panel,
              {
                height: sheetHeight,
                backgroundColor: colors.canvas,
                opacity,
                transform: [{ translateY: reducedMotion ? 0 : y }],
                paddingBottom: Math.max(insets.bottom, 16),
              },
            ]}
          >
            <View {...pan.panHandlers} style={styles.handleArea} accessible={false}>
              <View
                style={{ height: 5, width: 36, borderRadius: 3, backgroundColor: colors.border }}
              />
            </View>
            <View style={styles.heading}>
              <View style={{ flex: 1, gap: 3 }}>
                <Label accessibilityRole="header" style={type.heading}>
                  {content.title}
                </Label>
                {!!content.subtitle && (
                  <Label style={[type.footnote, { color: colors.secondary }]}>
                    {content.subtitle}
                  </Label>
                )}
              </View>
              <IconButton
                name="close"
                label={`Close ${content.title.toLowerCase()}`}
                onPress={() => dismiss()}
                disabled={!dismissible}
              />
            </View>
            <View style={{ flex: 1, minHeight: 0 }}>{content.children}</View>
            {content.footer && (
              <View
                style={{
                  paddingHorizontal: 22,
                  paddingTop: 16,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.border,
                }}
              >
                {content.footer}
              </View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '100%',
    alignSelf: 'center',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  handleArea: { height: 28, alignItems: 'center', justifyContent: 'center' },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 22,
    paddingBottom: 18,
  },
});
