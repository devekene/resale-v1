import type { ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from './theme';
import { layout, radii, spacing, typography } from './tokens';

export function Screen({ children, form = false }: { children: ReactNode; form?: boolean }) {
  const { colors } = useTheme();
  const scroll = (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      {form && Platform.OS === 'ios' ? (
        <KeyboardAvoidingView behavior="padding" style={styles.safeArea}>
          {scroll}
        </KeyboardAvoidingView>
      ) : (
        scroll
      )}
    </SafeAreaView>
  );
}

export function Heading({
  children,
  section = false,
  headingRef,
}: {
  children: ReactNode;
  section?: boolean;
  headingRef?: Ref<HostInstance>;
}) {
  const { colors } = useTheme();
  return (
    <Text
      ref={headingRef}
      accessibilityRole="header"
      maxFontSizeMultiplier={section ? 0 : 2}
      style={[section ? typography.section : typography.title, { color: colors.text }]}
    >
      {children}
    </Text>
  );
}

export function ScreenState({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityLiveRegion="polite"
      accessibilityState={{ busy }}
      style={[typography.body, { color: colors.muted }]}
    >
      {children}
    </Text>
  );
}

export function Button({
  children,
  onPress,
  selected,
  primary = false,
  disabled = false,
  label,
  buttonRef,
}: {
  children: string;
  onPress: () => void;
  selected?: boolean;
  primary?: boolean;
  disabled?: boolean;
  label?: string;
  buttonRef?: Ref<HostInstance>;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      ref={buttonRef}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.surface, borderColor: colors.border },
        (selected || primary) && { backgroundColor: colors.accent, borderColor: colors.accent },
        pressed && { backgroundColor: colors.pressed },
        disabled && styles.disabled,
      ]}
    >
      {({ pressed }) => (
        <Text
          style={[
            typography.label,
            { color: (selected || primary) && !pressed ? colors.onAccent : colors.text },
          ]}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { paddingHorizontal: layout.screenGutter, paddingVertical: spacing.xl },
  content: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  button: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: layout.touchTarget,
    minWidth: layout.touchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: radii.control,
    borderWidth: 1,
  },
  disabled: { opacity: 0.65 },
});
