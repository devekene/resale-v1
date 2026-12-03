import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from './theme';
import { layout, radii, spacing, typography } from './tokens';

export function TextField({
  label,
  disabled,
  multiline,
  ...props
}: Pick<TextInputProps, 'value' | 'onChangeText' | 'maxLength' | 'inputMode' | 'multiline'> & {
  label: string;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[typography.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        editable={!disabled}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  input: {
    ...typography.body,
    minHeight: layout.touchTarget,
    borderWidth: 1,
    borderRadius: radii.control,
    padding: spacing.md,
  },
  multiline: { minHeight: 108, textAlignVertical: 'top' },
});
