import { StyleSheet, View } from 'react-native';
import type { DemoPersona } from '@/services/contracts/session';
import type { TrustTarget } from '@/services/contracts/trust';
import { Button } from '@/ui/primitives';
import { spacing } from '@/ui/tokens';

export type SafetyAction = 'report' | 'block';
export type OpenSafetyAction = (action: SafetyAction, target: TrustTarget) => void;

export function SafetyActions({
  target,
  person,
  onOpen,
}: {
  target: TrustTarget;
  person: DemoPersona;
  onOpen: OpenSafetyAction;
}) {
  return (
    <View style={styles.actions}>
      <Button
        label={
          target.kind === 'offer' ? `Report offer from ${person.alias}` : `Report ${target.kind}`
        }
        onPress={() => onOpen('report', target)}
      >
        {`Report ${target.kind}`}
      </Button>
      <Button onPress={() => onOpen('block', target)}>{`Block ${person.alias}`}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
