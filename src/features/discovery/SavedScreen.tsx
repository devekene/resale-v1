import { useRef, useState } from 'react';
import type { HostInstance } from 'react-native';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { ListingCard, type OpenListing } from './ListingCard';
import { DemoPersonaChoices, DemoDialog } from '@/features/shared/DemoDialog';
import { useSavedSession, type SavedSession } from './savedSession';

export function SavedScreen({
  session,
  onBack,
  onOpenListing,
}: {
  session: SavedSession;
  onBack: () => void;
  onOpenListing: OpenListing;
}) {
  const { result, retry } = useSavedSession(session);
  const [signInOpen, setSignInOpen] = useState(false);
  const trigger = useRef<HostInstance>(null);

  return (
    <Screen>
      <Button onPress={onBack}>Back to browsing</Button>
      <Heading>Saved listings</Heading>
      {!session.viewer ? (
        <>
          <ScreenState>Sign in with a demo persona to see saved listings.</ScreenState>
          <Button buttonRef={trigger} onPress={() => setSignInOpen(true)}>
            Demo sign-in
          </Button>
        </>
      ) : !result ? (
        <ScreenState busy>Loading saved listings…</ScreenState>
      ) : !result.ok ? (
        <>
          <ScreenState>Couldn’t load saved listings.</ScreenState>
          <Button onPress={retry}>Try again</Button>
        </>
      ) : result.data.length ? (
        result.data.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            session={session}
            isSaved
            onOpen={onOpenListing}
          />
        ))
      ) : (
        <ScreenState>No saved listings yet.</ScreenState>
      )}
      <DemoDialog
        title={signInOpen && !session.viewer ? 'Demo sign-in' : undefined}
        onClose={() => setSignInOpen(false)}
        returnFocus={trigger}
      >
        <DemoPersonaChoices session={session} onSignIn={() => setSignInOpen(false)} />
        <Button onPress={() => setSignInOpen(false)}>Cancel</Button>
      </DemoDialog>
    </Screen>
  );
}
