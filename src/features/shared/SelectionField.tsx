import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { spacing, typography } from '@/ui/tokens';

export function SelectionField({
  label,
  options,
  value,
  onChange,
  disabled = false,
  clearLabel,
}: {
  label: string;
  options: readonly { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  clearLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[typography.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.choices}>
        {clearLabel && (
          <Button selected={!value} disabled={disabled} onPress={() => onChange('')}>
            {clearLabel}
          </Button>
        )}
        {options.map(({ id, name }) => (
          <Button key={id} selected={value === id} disabled={disabled} onPress={() => onChange(id)}>
            {name}
          </Button>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
