import { useCallback, useState } from 'react';
import { marketplaceLimits, parseMarketplaceMoney } from '@/domain/marketplace';
import { SelectionField } from '@/features/shared/SelectionField';
import { useRead } from '@/features/shared/useRead';
import type { ListingsService } from '@/services/contracts/listings';
import type { OfferInput, OffersService, WantedService } from '@/services/contracts/marketplace';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { TextField } from '@/ui/TextField';
import { DraftFrame } from './DraftFrame';
import { MarketplaceUnavailable } from './sessionAccess';

export function OfferDraft({
  id,
  viewerId,
  wanted,
  privacyRevision,
  offers,
  listings,
  onBack,
  onSent,
}: {
  id: string;
  viewerId: string;
  wanted: WantedService;
  privacyRevision: number;
  offers: OffersService;
  listings: ListingsService;
  onBack: () => void;
  onSent: () => void;
}) {
  const readRequest = useCallback(
    (signal: AbortSignal) => wanted.getRequest(id, signal),
    [id, wanted],
  );
  const readOffer = useCallback(
    (signal: AbortSignal) => offers.getMyOffer(id, signal),
    [id, offers],
  );
  const request = useRead(readRequest, { scope: String(privacyRevision) });
  const existing = useRead(readOffer, { scope: String(privacyRevision) });

  if (!request.result || !existing.result) {
    return (
      <Screen>
        <Button onPress={onBack}>Back</Button>
        <ScreenState busy>Checking request…</ScreenState>
      </Screen>
    );
  }
  if (!request.result.ok || !existing.result.ok) {
    if (
      (!request.result.ok && request.result.error.retryable) ||
      (!existing.result.ok && existing.result.error.retryable)
    ) {
      return (
        <Screen>
          <Button onPress={onBack}>Back</Button>
          <Heading section>Couldn’t check the request</Heading>
          <Button
            onPress={() => {
              request.retry();
              existing.retry();
            }}
          >
            Try again
          </Button>
        </Screen>
      );
    }
    return <MarketplaceUnavailable onBack={onBack}>Request unavailable</MarketplaceUnavailable>;
  }
  if (request.result.data.requester.id === viewerId)
    return (
      <MarketplaceUnavailable onBack={onBack}>
        You can’t offer on your own request
      </MarketplaceUnavailable>
    );
  if (existing.result.data)
    return (
      <MarketplaceUnavailable onBack={onBack}>You already sent an offer</MarketplaceUnavailable>
    );
  if (request.result.data.status === 'closed')
    return <MarketplaceUnavailable onBack={onBack}>This request is closed</MarketplaceUnavailable>;

  return (
    <OfferFields
      id={id}
      title={request.result.data.title}
      viewerId={viewerId}
      listings={listings}
      offers={offers}
      onBack={onBack}
      onSent={onSent}
    />
  );
}

function OfferFields({
  id,
  title,
  viewerId,
  listings,
  offers,
  onBack,
  onSent,
}: {
  id: string;
  title: string;
  viewerId: string;
  listings: ListingsService;
  offers: OffersService;
  onBack: () => void;
  onSent: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [listingId, setListing] = useState('');
  const [showListings, setShowListings] = useState(false);
  const readListings = useCallback(
    (signal: AbortSignal) => listings.listMyListings(signal),
    [listings],
  );
  const owned = useRead(readListings, { enabled: showListings, scope: viewerId });
  const published = owned.result?.ok
    ? owned.result.data.filter(({ status }) => status === 'published')
    : [];

  function prepare(): OfferInput | string {
    const parsed = parseMarketplaceMoney(amount);
    if (!parsed) return 'Enter a valid positive offer amount in naira.';
    return { amount: parsed, ...(note.trim() && { note }), ...(listingId && { listingId }) };
  }

  return (
    <DraftFrame
      title="Send an offer"
      action="Send demo offer"
      completed="Demo offer sent"
      viewLabel="Back to request"
      dirty={Boolean(amount || note || listingId)}
      onBack={onBack}
      onView={onSent}
      prepare={prepare}
      write={(input, key) => offers.sendOffer(id, input, key)}
    >
      {(locked) => (
        <>
          <Heading section>{title}</Heading>
          <TextField
            label="Offer amount (NGN)"
            value={amount}
            onChangeText={setAmount}
            maxLength={marketplaceLimits.amount}
            inputMode="decimal"
            disabled={locked}
          />
          <TextField
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            maxLength={marketplaceLimits.note}
            multiline
            disabled={locked}
          />
          {!showListings ? (
            <Button disabled={locked} onPress={() => setShowListings(true)}>
              Link one of my listings
            </Button>
          ) : !owned.result ? (
            <ScreenState busy>Loading your listings…</ScreenState>
          ) : !owned.result.ok ? (
            <Button disabled={locked} onPress={owned.retry}>
              Retry your listings
            </Button>
          ) : !published.length ? (
            <ScreenState>You have no published listings to link.</ScreenState>
          ) : (
            <SelectionField
              label="Link a listing (optional)"
              options={published.map(({ id, title }) => ({ id, name: title }))}
              value={listingId}
              onChange={setListing}
              clearLabel="No linked listing"
              disabled={locked}
            />
          )}
        </>
      )}
    </DraftFrame>
  );
}
