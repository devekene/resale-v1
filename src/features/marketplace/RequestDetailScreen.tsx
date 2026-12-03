import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatPrice } from '@/domain/listing';
import { useRead } from '@/features/shared/useRead';
import { SafetyActions, type OpenSafetyAction } from '@/features/trust/SafetyActions';
import type { Offer, OffersService, WantedService } from '@/services/contracts/marketplace';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { radii, spacing, typography } from '@/ui/tokens';
import { CloseMarketplaceItem } from './CloseMarketplaceItem';
import { formatRequestBudget } from './WantedScreen';

export function RequestDetailScreen({
  id,
  viewerId,
  wanted,
  offers,
  revision,
  privacyRevision,
  historyRevision,
  blockedPersonIds,
  onBack,
  onOffer,
  onIncoming,
  onListing,
  onSafety,
}: {
  id: string | undefined;
  viewerId: string | undefined;
  wanted: WantedService;
  offers: OffersService;
  revision: number;
  privacyRevision: number;
  historyRevision: number;
  blockedPersonIds: ReadonlySet<string>;
  onBack: () => void;
  onOffer: () => void;
  onIncoming: () => void;
  onListing: (id: string) => void;
  onSafety: OpenSafetyAction;
}) {
  const { colors } = useTheme();
  const readRequest = useCallback(
    (signal: AbortSignal) => wanted.getRequest(id ?? '', signal),
    [id, wanted],
  );
  const readOffer = useCallback(
    (signal: AbortSignal) => offers.getMyOffer(id ?? '', signal),
    [id, offers],
  );
  const requestRead = useRead(readRequest, {
    enabled: Boolean(id),
    scope: String(historyRevision),
    revision,
  });
  const cached = requestRead.result?.ok ? requestRead.result.data : undefined;
  const request = cached && !blockedPersonIds.has(cached.requester.id) ? cached : undefined;
  const own = Boolean(request && request.requester.id === viewerId);
  const offer = useRead(readOffer, {
    enabled: Boolean(request && viewerId && !own),
    scope: String(privacyRevision),
    revision,
  });
  const closed = request?.status === 'closed';
  const unavailable =
    !id ||
    (cached && !request) ||
    (requestRead.result && !requestRead.result.ok && !requestRead.result.error.retryable);

  return (
    <Screen key={unavailable ? 'unavailable' : 'request'}>
      <Button onPress={onBack}>Back</Button>
      {request ? (
        <>
          <View style={styles.intro}>
            <Text style={[typography.metadata, { color: colors.muted }]}>
              {request.region.name} · {closed ? 'Closed request' : 'Open request'}
            </Text>
            <Heading>{request.title}</Heading>
            <Text style={[typography.price, { color: colors.accent }]}>
              {formatRequestBudget(request)}
            </Text>
          </View>
          <View style={styles.intro}>
            <Heading section>What they’re looking for</Heading>
            <Text style={[typography.body, { color: colors.text }]}>{request.description}</Text>
            <Text style={[typography.metadata, { color: colors.muted }]}>
              Posted by {request.requester.alias}
            </Text>
          </View>
          {own ? (
            <>
              <Button primary onPress={onIncoming}>
                Incoming offers
              </Button>
              {!closed && (
                <CloseMarketplaceItem
                  kind="request"
                  close={() => wanted.closeRequest(request.id)}
                />
              )}
            </>
          ) : offer.result?.ok && offer.result.data ? (
            <OfferCard title="Your demo offer" offer={offer.result.data} onListing={onListing} />
          ) : !closed && !viewerId ? (
            <Button primary onPress={onOffer}>
              Send an offer
            </Button>
          ) : !offer.result ? (
            <ScreenState busy>Checking for your offer…</ScreenState>
          ) : !offer.result.ok ? (
            <Button onPress={offer.retry}>Retry offer status</Button>
          ) : !closed ? (
            <Button primary onPress={onOffer}>
              Send an offer
            </Button>
          ) : null}
          {!own && (
            <SafetyActions
              target={{ kind: 'request', id: request.id }}
              person={request.requester}
              onOpen={onSafety}
            />
          )}
        </>
      ) : unavailable ? (
        <Heading section>Request unavailable</Heading>
      ) : requestRead.result ? (
        <>
          <Heading section>Couldn’t load the request</Heading>
          <Button onPress={requestRead.retry}>Try again</Button>
        </>
      ) : (
        <ScreenState busy>Loading request…</ScreenState>
      )}
    </Screen>
  );
}

export function IncomingOffersScreen({
  id,
  offers,
  viewerId,
  revision,
  privacyRevision,
  onBack,
  onListing,
  onSafety,
}: {
  id: string | undefined;
  offers: OffersService;
  viewerId: string | undefined;
  revision: number;
  privacyRevision: number;
  onBack: () => void;
  onListing: (id: string) => void;
  onSafety: OpenSafetyAction;
}) {
  const read = useCallback(
    (signal: AbortSignal) => offers.listIncomingOffers(id ?? '', signal),
    [id, offers],
  );
  const { result, retry } = useRead(read, {
    enabled: Boolean(id && viewerId),
    scope: String(privacyRevision),
    revision,
  });
  const unavailable = !id || !viewerId || (result && !result.ok && !result.error.retryable);

  return (
    <Screen key={privacyRevision}>
      <Button onPress={onBack}>Back</Button>
      {unavailable ? (
        <Heading section>Offers unavailable</Heading>
      ) : (
        <>
          <Heading>Incoming offers</Heading>
          {!result ? (
            <ScreenState busy>Loading offers…</ScreenState>
          ) : !result.ok ? (
            <>
              <ScreenState>Couldn’t load offers.</ScreenState>
              <Button onPress={retry}>Try again</Button>
            </>
          ) : result.data.length ? (
            result.data.map((offer) => (
              <OfferCard
                key={offer.id}
                title={`From ${offer.sender.alias}`}
                offer={offer}
                onListing={onListing}
                onSafety={onSafety}
              />
            ))
          ) : (
            <ScreenState>No offers yet.</ScreenState>
          )}
        </>
      )}
    </Screen>
  );
}

function OfferCard({
  title,
  offer,
  onListing,
  onSafety,
}: {
  title: string;
  offer: Offer;
  onListing: (id: string) => void;
  onSafety?: OpenSafetyAction;
}) {
  const { colors } = useTheme();
  const { listingId } = offer;

  return (
    <View style={[styles.offer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Heading section>{title}</Heading>
      <Text style={[typography.price, { color: colors.accent }]}>{formatPrice(offer.amount)}</Text>
      {offer.note ? (
        <Text style={[typography.body, { color: colors.text }]}>{offer.note}</Text>
      ) : null}
      {listingId && <Button onPress={() => onListing(listingId)}>View linked listing</Button>}
      {onSafety && (
        <SafetyActions
          target={{ kind: 'offer', id: offer.id }}
          person={offer.sender}
          onOpen={onSafety}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.sm },
  offer: { gap: spacing.sm, borderWidth: 1, borderRadius: radii.card, padding: spacing.md },
});
