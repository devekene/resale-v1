import { StyleSheet, View } from 'react-native';
import type { CatalogScenario, DemoControls } from '@/services/contracts/demo';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { useTheme, type ThemeMode } from '@/ui/theme';
import { spacing } from '@/ui/tokens';

const scenarios: { id: CatalogScenario; label: string }[] = [
  { id: 'happy-path', label: 'Listings available' },
  { id: 'slow-read', label: 'Slow discovery reads' },
  { id: 'empty-results', label: 'Empty discovery' },
  { id: 'temporary-read', label: 'Fail the next discovery read' },
  { id: 'temporary-save', label: 'Fail the next save' },
  { id: 'write-response-lost', label: 'Lose the next publish and offer responses' },
  { id: 'closed-or-duplicate', label: 'Close a request during the next offer' },
  { id: 'report', label: 'Lose the next report response' },
  { id: 'blocked-or-forbidden', label: 'Apply the demo block between Ada and Tola' },
];

const appearances: { mode: ThemeMode; label: string }[] = [
  { mode: 'system', label: 'System' },
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
];

export function DemoScreen({
  demo,
  onClose,
  onTestRecovery,
}: {
  demo: DemoControls;
  onClose: () => void;
  onTestRecovery: () => void;
}) {
  const { mode, setMode } = useTheme();

  return (
    <Screen>
      <Button onPress={onClose}>Return to Explore</Button>
      <Heading>Demo controls</Heading>
      <ScreenState>Use simulated personas and marketplace responses.</ScreenState>
      <View style={styles.group}>
        <Heading section>Appearance</Heading>
        <View style={styles.appearances}>
          {appearances.map((appearance) => (
            <Button
              key={appearance.mode}
              selected={mode === appearance.mode}
              onPress={() => setMode(appearance.mode)}
            >
              {appearance.label}
            </Button>
          ))}
        </View>
      </View>
      <View style={styles.group}>
        <Heading section>Marketplace scenario</Heading>
        {scenarios.map(({ id, label }) => (
          <Button
            key={id}
            selected={demo.scenario === id}
            onPress={() => {
              demo.selectScenario(id);
              onClose();
            }}
          >
            {label}
          </Button>
        ))}
      </View>
      <View style={styles.group}>
        <Heading section>Demo session</Heading>
        <Button selected={!demo.viewer} onPress={demo.signOut}>
          Guest
        </Button>
        {demo.personas.map(({ id, alias }) => (
          <Button key={id} selected={demo.viewer?.id === id} onPress={() => demo.signInAs(id)}>
            {alias}
          </Button>
        ))}
      </View>
      <Button
        onPress={() => {
          setMode('system');
          demo.reset();
        }}
      >
        Reset demo
      </Button>
      <Button onPress={onTestRecovery}>Test screen recovery</Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  appearances: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
