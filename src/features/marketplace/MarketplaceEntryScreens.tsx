import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import { formatPrice } from '@/domain/listing';
import { DemoDialog, DemoPersonaChoices } from '@/features/shared/DemoDialog';
import { useRead } from '@/features/shared/useRead';
import type { ListingsService } from '@/services/contracts/listings';
import type { OffersService, WantedService } from '@/services/contracts/marketplace';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { spacing } from '@/ui/tokens';
import { MarketplaceSignIn, type DemoAccess } from './sessionAccess';

export function CreateScreen({
  onBack,
  onListing,
  onRequest,
  onActivity,
}: {
  onBack: () => void;
  onListing: () => void;
  onRequest: () => void;
  onActivity: () => void;
}) {
  return (
    <Screen>
      <Button onPress={onBack}>Back</Button>
      <Heading>Create</Heading>
      <View style={styles.group}>
        <Button primary onPress={onListing}>
          List an item
        </Button>
        <ScreenState>Publish something you want to sell using a demo photo.</ScreenState>
      </View>
      <View style={styles.group}>
        <Button primary onPress={onRequest}>
          Post a request
        </Button>
        <ScreenState>Describe what you’re looking for so sellers can respond.</ScreenState>
      </View>
      <Button onPress={onActivity}>My activity</Button>
    </Screen>
  );
}

export function MyActivityScreen({
  session,
  wanted,
  offers,
  listings,
  revision,
  privacyRevision,
  onBack,
  onListing,
  onRequest,
  onSignOut,
}: {
  session: DemoAccess;
  wanted: WantedService;
  offers: OffersService;
  listings: ListingsService;
  revision: number;
  privacyRevision: number;
  onBack: () => void;
  onListing: (id: string) => void;
  onRequest: (id: string) => void;
  onSignOut: () => void;
}) {
  const [switchOpen, setSwitchOpen] = useState(false);
  const switchButton = useRef<HostInstance>(null);
  const viewerId = session.viewer?.id;
  const readRequests = useCallback(
    (signal: AbortSignal) => wanted.listMyRequests(signal),
    [wanted],
  );
  const readListings = useCallback(
    (signal: AbortSignal) => listings.listMyListings(signal),
    [listings],
  );
  const options = { enabled: Boolean(viewerId), scope: String(privacyRevision), revision };
  const readSent = useCallback((signal: AbortSignal) => offers.listMyOffers(signal), [offers]);
  const requests = useRead(readRequests, options);
  const owned = useRead(readListings, options);
  const sent = useRead(readSent, options);

  if (!session.viewer) return <MarketplaceSignIn session={session} onBack={onBack} />;

  return (
    <Screen>
      <Button onPress={onBack}>Back</Button>
      <Heading>My activity</Heading>
      <View style={styles.group}>
        <ScreenState>Demo persona · {session.viewer.alias}</ScreenState>
        <View style={styles.actions}>
          <Button buttonRef={switchButton} onPress={() => setSwitchOpen(true)}>
            Switch demo persona
          </Button>
          <Button onPress={onSignOut}>Sign out of demo</Button>
        </View>
      </View>
      <View style={styles.group}>
        <Heading section>My requests</Heading>
        {!requests.result ? (
          <ScreenState busy>Loading your requests…</ScreenState>
        ) : !requests.result.ok ? (
          <Button onPress={requests.retry}>Retry requests</Button>
        ) : requests.result.data.length ? (
          requests.result.data.map((request) => (
            <Button key={request.id} onPress={() => onRequest(request.id)}>
              {`${request.title} · ${request.status === 'open' ? 'Open' : 'Closed'}`}
            </Button>
          ))
        ) : (
          <ScreenState>You haven’t posted a request yet.</ScreenState>
        )}
      </View>
      <View style={styles.group}>
        <Heading section>My listings</Heading>
        {!owned.result ? (
          <ScreenState busy>Loading your listings…</ScreenState>
        ) : !owned.result.ok ? (
          <Button onPress={owned.retry}>Retry listings</Button>
        ) : owned.result.data.length ? (
          owned.result.data.map((listing) => (
            <Button key={listing.id} onPress={() => onListing(listing.id)}>
              {`${listing.title} · ${listing.status === 'published' ? 'Published' : 'Closed'}`}
            </Button>
          ))
        ) : (
          <ScreenState>You haven’t published a listing yet.</ScreenState>
        )}
      </View>
      <View style={styles.group}>
        <Heading section>My offers</Heading>
        {!sent.result ? (
          <ScreenState busy>Loading your offers…</ScreenState>
        ) : !sent.result.ok ? (
          <Button onPress={sent.retry}>Retry offers</Button>
        ) : sent.result.data.length ? (
          sent.result.data.map(({ id, requestId, requestTitle, amount }) => (
            <Button
              key={id}
              onPress={() => onRequest(requestId)}
            >{`${requestTitle} · ${formatPrice(amount)}`}</Button>
          ))
        ) : (
          <ScreenState>You haven’t sent an offer yet.</ScreenState>
        )}
      </View>
      <DemoDialog
        title={switchOpen ? 'Switch demo persona' : undefined}
        returnFocus={switchButton}
        onClose={() => setSwitchOpen(false)}
      >
        <DemoPersonaChoices session={session} onSignIn={() => setSwitchOpen(false)} />
        <Button onPress={() => setSwitchOpen(false)}>Cancel</Button>
      </DemoDialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
