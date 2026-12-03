import type { ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { ThemeProvider } from '@/ui/theme';

export function StartupErrorScreen({ retry }: ErrorBoundaryProps) {
  return (
    <ThemeProvider>
      <StatusBar style="auto" />
      <Screen>
        <Heading>Couldn’t open Resale</Heading>
        <ScreenState>Try opening the app again.</ScreenState>
        <Button onPress={() => void retry()}>Try again</Button>
      </Screen>
    </ThemeProvider>
  );
}
