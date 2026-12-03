import { useCanGoBack, useRouter } from 'expo-router';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';

export default function UnavailableRoute() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <Screen>
      <Heading>Page unavailable</Heading>
      <ScreenState>
        {canGoBack ? 'Return to the previous screen.' : 'Head to Explore to continue.'}
      </ScreenState>
      <Button onPress={() => (canGoBack ? router.back() : router.replace('/explore'))}>
        {canGoBack ? 'Go back' : 'Open Explore'}
      </Button>
    </Screen>
  );
}
