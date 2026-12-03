import { useCanGoBack, useRouter, type ErrorBoundaryProps } from 'expo-router';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';

export function ScreenErrorScreen({ retry }: ErrorBoundaryProps) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <Screen>
      <Heading>Couldn’t open this screen</Heading>
      <ScreenState>Try this screen again or return to browsing.</ScreenState>
      <Button onPress={() => void retry()}>Try again</Button>
      <Button onPress={() => (canGoBack ? router.back() : router.replace('/explore'))}>
        {canGoBack ? 'Go back' : 'Open Explore'}
      </Button>
    </Screen>
  );
}
