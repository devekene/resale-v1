import { isCondition } from '@/domain/listing';
import { isMarketplaceId, isMarketplaceMoney } from '@/domain/marketplace';
import type { CatalogScenario } from '@/services/contracts/demo';
import type { ListingsService, SavedService } from '@/services/contracts/listings';
import type { DemoPersona } from '@/services/contracts/session';
import { fixtureListings } from './listingFixtures';
import { newestFirst, type MockMarket } from './marketState';
import {
  createMarketWrites,
  invalid,
  unauthenticated,
  unavailable,
  validateMarketplaceFields,
} from './marketWrites';
import { paginate } from './paging';
import { createMockRead } from './reads';
import { areBlocked, canSeeListing } from './visibility';

const fixturePhotos = fixtureListings.flatMap(({ photos }) => photos);

function normalizeSearch(value: string) {
  return value.trim().toLowerCase().split(/\s+/).join(' ');
}

export function createMockListings(
  scenario: CatalogScenario,
  market: MockMarket,
  getViewer: () => DemoPersona | null,
  onChange: () => void,
): ListingsService {
  const browse = createMockRead(scenario);
  const detail = createMockRead(scenario);
  const owned = createMockRead(scenario);
  const readFixtures = createMockRead('happy-path');
  const write = createMarketWrites(market, scenario, onChange);

  return {
    async browseListings(query, signal) {
      const viewerId = getViewer()?.id;
      const result = await browse(() => undefined, signal);
      if (!result.ok) return result;
      if (getViewer()?.id !== viewerId)
        return { ok: false, error: { code: 'aborted', retryable: false } };
      const search = normalizeSearch(query.search);
      const words = search ? search.split(' ') : [];
      const items =
        scenario === 'empty-results'
          ? []
          : [...market.listings.values()]
              .filter((listing) => {
                if (
                  listing.status !== 'published' ||
                  areBlocked(market, viewerId, listing.seller.id)
                )
                  return false;
                if (query.categoryId && query.categoryId !== listing.categoryId) return false;
                if (query.regionId && query.regionId !== listing.region.id) return false;
                const text = normalizeSearch(`${listing.title} ${listing.description}`);
                return words.every((word) => text.includes(word));
              })
              .sort(newestFirst);
      return paginate(items, query, [
        'listings',
        viewerId,
        market.blocks.size,
        search,
        query.categoryId,
        query.regionId,
      ]);
    },

    async getListing(id, signal) {
      const viewerId = getViewer()?.id;
      if (!isMarketplaceId(id) || !canSeeListing(market, viewerId, id)) return unavailable;
      const result = await detail(() => undefined, signal);
      if (!result.ok) return result;
      const listing = market.listings.get(id);
      return listing && getViewer()?.id === viewerId && canSeeListing(market, viewerId, id)
        ? { ok: true, data: listing }
        : unavailable;
    },

    async listMyListings(signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const result = await owned(
        () =>
          [...market.listings.values()]
            .filter(({ seller }) => seller.id === viewer.id)
            .sort(newestFirst),
        signal,
      );
      return getViewer()?.id === viewer.id ? result : unavailable;
    },

    listPhotoFixtures: (signal) => readFixtures(() => fixturePhotos, signal),

    async publishListing(input, operationKey) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const region = validateMarketplaceFields(input);
      const photo = fixturePhotos.find(({ assetKey }) => assetKey === input.photoAssetKey);
      if (!region || !photo || !isMarketplaceMoney(input.price) || !isCondition(input.condition)) {
        return invalid;
      }

      const title = input.title.trim();
      const description = input.description.trim();
      const payload = [
        title,
        description,
        input.categoryId,
        region.id,
        input.condition,
        input.price.minor,
        photo.assetKey,
      ];

      return write(
        'publishListing',
        viewer,
        operationKey,
        payload,
        () => {
          const created = market.allocate('listing');
          market.listings.set(created.id, {
            ...created,
            seller: viewer,
            title,
            description,
            categoryId: input.categoryId,
            region,
            condition: input.condition,
            price: { ...input.price },
            photos: [photo],
            status: 'published',
          });
          return { ok: true, data: { id: created.id } };
        },
        ({ id }) => market.listings.get(id)?.seller.id === viewer.id,
      );
    },

    async closeListing(id) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const listing = isMarketplaceId(id) ? market.listings.get(id) : undefined;
      if (!listing || listing.seller.id !== viewer.id) return unavailable;
      if (listing.status === 'published') {
        market.listings.set(id, { ...listing, status: 'closed' });
        onChange();
      }
      return { ok: true, data: { id } };
    },
  };
}

export function createMockSaved(
  scenario: CatalogScenario,
  market: MockMarket,
  savedByViewer: Map<string, Set<string>>,
  getViewer: () => DemoPersona | null,
  onChange: () => void,
): SavedService {
  const read = createMockRead('happy-path');
  let failNextWrite = scenario === 'temporary-save';

  return {
    async listSaved(signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const result = await read(() => undefined, signal);
      if (!result.ok) return result;
      if (getViewer()?.id !== viewer.id) return unauthenticated;
      const ids = savedByViewer.get(viewer.id);
      const data = Array.from(ids ?? [])
        .reverse()
        .flatMap((id) => {
          const listing = market.listings.get(id);
          return listing?.status === 'published' &&
            !areBlocked(market, viewer.id, listing.seller.id)
            ? [listing]
            : [];
        });
      return { ok: true, data };
    },

    async setSaved(id, desired) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const listing = market.listings.get(id);
      if (
        !isMarketplaceId(id) ||
        (desired &&
          (listing?.status !== 'published' || areBlocked(market, viewer.id, listing.seller.id)))
      )
        return unavailable;
      if (failNextWrite) {
        failNextWrite = false;
        return { ok: false, error: { code: 'temporary', retryable: true } };
      }

      let ids = savedByViewer.get(viewer.id);
      if (desired && !ids?.has(id)) {
        ids ??= new Set();
        ids.add(id);
        savedByViewer.set(viewer.id, ids);
        onChange();
      } else if (!desired && ids?.delete(id)) {
        onChange();
      }

      return { ok: true, data: desired };
    },
  };
}
