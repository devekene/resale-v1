import { Fragment, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatCondition, formatPrice } from '@/domain/listing';
import { CloseMarketplaceItem } from '@/features/marketplace/CloseMarketplaceItem';
import { SafetyActions, type OpenSafetyAction } from '@/features/trust/SafetyActions';
import type { ListingsService } from '@/services/contracts/listings';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { radii, spacing, typography } from '@/ui/tokens';
import { ListingPhoto } from './ListingPhoto';
import { ListingSaveButton } from './ListingSaveButton';
import type { PhotoOrigin } from './PhotoOrigins';
import { useSavedSession, type SavedSession } from './savedSession';
import { useRead } from '@/features/shared/useRead';

export function ListingDetailScreen({
  id,
  origin,
  onBack,
  onSafety,
  listings,
  revision,
  session,
}: {
  id: string | undefined;
  origin: PhotoOrigin | undefined;
  onBack: () => void;
  onSafety: OpenSafetyAction;
  listings: ListingsService;
  revision: number;
  session: SavedSession;
}) {
  const { colors } = useTheme();
  const read = useCallback(
    (signal: AbortSignal) => {
      return listings.getListing(id ?? '', signal);
    },
    [id, listings],
  );
  const { result, retry } = useRead(read, {
    enabled: Boolean(id),
    revision,
  });
  const { result: saved, retry: retrySaved } = useSavedSession(session);
  const cached = result?.ok ? result.data : undefined;
  const listing =
    cached &&
    (cached.seller.id === session.viewer?.id ||
      (cached.status === 'published' && !session.blockedPersonIds.has(cached.seller.id)))
      ? cached
      : undefined;
  const closed = listing?.status === 'closed';
  const unavailable =
    !id || (cached && !listing) || (result && !result.ok && !result.error.retryable);

  return (
    <Screen key={unavailable ? 'unavailable' : 'listing'}>
      <Button onPress={onBack}>Back to browsing</Button>
      {listing ? (
        <Fragment key={listing.id}>
          <ListingPhoto photo={listing.photos[0]} origin={origin} presentation="detail" />
          <View style={styles.titleBlock}>
            <Heading>{listing.title}</Heading>
            <Text style={[styles.price, { color: colors.accent }]}>
              {formatPrice(listing.price)}
            </Text>
          </View>
          {closed ? (
            <ScreenState>Closed listing</ScreenState>
          ) : saved && !saved.ok ? (
            <>
              <ScreenState>Couldn’t check whether this item is saved.</ScreenState>
              <Button onPress={retrySaved}>Retry saved listings</Button>
            </>
          ) : (
            <ListingSaveButton
              listing={listing}
              session={session}
              isSaved={saved?.data.some((item) => item.id === listing.id)}
            />
          )}
          <View
            style={[styles.specs, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <DetailField label="Condition" value={formatCondition(listing.condition)} />
            <DetailField label="Location" value={listing.region.name} />
            <DetailField label="Listed by" value={listing.seller.alias} />
          </View>
          <View style={styles.titleBlock}>
            <Heading section>About this item</Heading>
            <Text style={[typography.body, { color: colors.text }]}>{listing.description}</Text>
          </View>
          {!closed && listing.seller.id === session.viewer?.id && (
            <CloseMarketplaceItem kind="listing" close={() => listings.closeListing(listing.id)} />
          )}
          {listing.seller.id !== session.viewer?.id && (
            <SafetyActions
              target={{ kind: 'listing', id: listing.id }}
              person={listing.seller}
              onOpen={onSafety}
            />
          )}
        </Fragment>
      ) : unavailable ? (
        <Heading section>Listing unavailable</Heading>
      ) : result ? (
        <>
          <Heading section>Couldn’t load listing</Heading>
          <Button onPress={retry}>Try again</Button>
        </>
      ) : (
        <ScreenState busy>Loading listing…</ScreenState>
      )}
    </Screen>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[typography.metadata, { color: colors.muted }]}>{label}</Text>
      <Text style={[typography.label, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titleBlock: { gap: spacing.sm },
  price: { ...typography.price, fontSize: 26 },
  specs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radii.card,
    padding: spacing.md,
  },
  field: { minWidth: 80, flexGrow: 1, gap: spacing.xs },
});
