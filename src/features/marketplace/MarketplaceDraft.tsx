import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatCondition, isCondition, type Condition } from '@/domain/listing';
import { isMarketplaceText, marketplaceLimits, parseMarketplaceMoney } from '@/domain/marketplace';
import { ListingPhoto } from '@/features/discovery/ListingPhoto';
import { SelectionField } from '@/features/shared/SelectionField';
import { useRead } from '@/features/shared/useRead';
import type { CatalogService } from '@/services/contracts/catalog';
import type { ListingsService } from '@/services/contracts/listings';
import type {
  ListingInput,
  Receipt,
  RequestInput,
  WantedService,
} from '@/services/contracts/marketplace';
import { Button, Heading, ScreenState } from '@/ui/primitives';
import { TextField } from '@/ui/TextField';
import { spacing } from '@/ui/tokens';
import { DraftFrame } from './DraftFrame';
import { useTaxonomy } from './useTaxonomy';

const conditions: readonly Condition[] = ['like_new', 'good', 'fair', 'for_parts'];
const conditionChoices = conditions.map((id) => ({ id, name: formatCondition(id) }));

type Draft =
  { kind: 'listing'; service: ListingsService } | { kind: 'request'; service: WantedService };

export function MarketplaceDraft({
  draft,
  catalog,
  onBack,
  onView,
}: {
  draft: Draft;
  catalog: CatalogService;
  onBack: () => void;
  onView: (receipt: Receipt) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [regionId, setRegionId] = useState('');
  const [condition, setCondition] = useState('');
  const [amount, setAmount] = useState('');
  const [max, setMax] = useState('');
  const [photoAssetKey, setPhoto] = useState('');
  const listing = draft.kind === 'listing';
  const listingService = listing ? draft.service : undefined;
  const taxonomy = useTaxonomy(catalog);
  const readPhotos = useCallback(
    (signal: AbortSignal) => {
      return (
        listingService?.listPhotoFixtures(signal) ??
        Promise.resolve({ ok: true as const, data: [] })
      );
    },
    [listingService],
  );
  const photos = useRead(readPhotos, { enabled: listing });
  const media = photos.result?.ok ? photos.result.data : [];
  const selectedPhoto = media.find(({ assetKey }) => assetKey === photoAssetKey);

  function prepare(): ListingInput | RequestInput | string {
    if (!isMarketplaceText(title, marketplaceLimits.title)) return 'Enter a title.';
    if (!isMarketplaceText(description, marketplaceLimits.description))
      return 'Enter a description.';
    if (!categoryId) return 'Choose a category.';
    if (!regionId) return 'Choose a region.';

    const fields = { title, description, categoryId, regionId };
    const parsedAmount = parseMarketplaceMoney(amount);
    if (listing) {
      if (!isCondition(condition)) return 'Choose the item condition.';
      if (!parsedAmount) return 'Enter a valid positive price in naira.';
      if (!selectedPhoto) return 'Choose a fixture photo.';
      return { ...fields, condition, price: parsedAmount, photoAssetKey };
    }

    const parsedMax = parseMarketplaceMoney(max);
    if (amount.trim() && !parsedAmount) return 'Enter a valid minimum budget in naira.';
    if (max.trim() && !parsedMax) return 'Enter a valid maximum budget in naira.';
    if (parsedAmount && parsedMax && parsedAmount.minor > parsedMax.minor)
      return 'Maximum budget must be at least the minimum.';
    return {
      ...fields,
      ...(parsedAmount && { minBudget: parsedAmount }),
      ...(parsedMax && { maxBudget: parsedMax }),
    };
  }

  return (
    <DraftFrame
      title={listing ? 'List an item' : 'Post a request'}
      action={listing ? 'Publish demo listing' : 'Publish demo request'}
      completed={listing ? 'Demo listing published' : 'Demo request published'}
      viewLabel={listing ? 'View listing' : 'View request'}
      dirty={Boolean(
        title ||
        description ||
        categoryId ||
        regionId ||
        condition ||
        amount ||
        max ||
        photoAssetKey,
      )}
      ready={!taxonomy.loading && !taxonomy.error && (!listing || Boolean(photos.result?.ok))}
      onBack={onBack}
      onView={onView}
      prepare={prepare}
      write={(input, key) => {
        if (draft.kind === 'listing' && 'photoAssetKey' in input)
          return draft.service.publishListing(input, key);
        if (draft.kind === 'request') return draft.service.publishRequest(input, key);
        return Promise.resolve({ ok: false, error: { code: 'validation', retryable: false } });
      }}
    >
      {(locked) => (
        <>
          <TextField
            label="Title"
            value={title}
            onChangeText={setTitle}
            maxLength={marketplaceLimits.title}
            disabled={locked}
          />
          <TextField
            label="Description"
            value={description}
            onChangeText={setDescription}
            maxLength={marketplaceLimits.description}
            multiline
            disabled={locked}
          />
          {taxonomy.loading && <ScreenState busy>Loading categories and regions…</ScreenState>}
          {taxonomy.error && <Button onPress={taxonomy.retry}>Retry categories and regions</Button>}
          {!taxonomy.loading && !taxonomy.error && !taxonomy.categories.length && (
            <ScreenState>Categories are unavailable in this demo scenario.</ScreenState>
          )}
          <SelectionField
            label="Category"
            options={taxonomy.categories}
            value={categoryId}
            onChange={setCategoryId}
            disabled={locked}
          />
          <SelectionField
            label="Region"
            options={taxonomy.regions}
            value={regionId}
            onChange={setRegionId}
            disabled={locked}
          />
          {listing ? (
            <>
              <SelectionField
                label="Condition"
                options={conditionChoices}
                value={condition}
                onChange={setCondition}
                disabled={locked}
              />
              <TextField
                label="Price (NGN)"
                value={amount}
                onChangeText={setAmount}
                maxLength={marketplaceLimits.amount}
                inputMode="decimal"
                disabled={locked}
              />
              <View style={styles.media}>
                <Heading section>Fixture photo</Heading>
                {!photos.result ? (
                  <ScreenState busy>Loading fixture photos…</ScreenState>
                ) : !photos.result.ok ? (
                  <Button onPress={photos.retry}>Retry fixture photos</Button>
                ) : (
                  <SelectionField
                    label="Choose one demo photo"
                    options={media.map(({ assetKey, description }) => ({
                      id: assetKey,
                      name: description,
                    }))}
                    value={photoAssetKey}
                    onChange={setPhoto}
                    disabled={locked}
                  />
                )}
                {selectedPhoto && <ListingPhoto photo={selectedPhoto} presentation="detail" />}
              </View>
            </>
          ) : (
            <>
              <TextField
                label="Minimum budget (NGN, optional)"
                value={amount}
                onChangeText={setAmount}
                maxLength={marketplaceLimits.amount}
                inputMode="decimal"
                disabled={locked}
              />
              <TextField
                label="Maximum budget (NGN, optional)"
                value={max}
                onChangeText={setMax}
                maxLength={marketplaceLimits.amount}
                inputMode="decimal"
                disabled={locked}
              />
            </>
          )}
        </>
      )}
    </DraftFrame>
  );
}

const styles = StyleSheet.create({ media: { gap: spacing.md } });
