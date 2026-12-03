import type { Condition, Money } from '@/domain/listing';
import type {
  ListingInput,
  MarketplaceQuery,
  OwnerRead,
  PageResult,
  WriteResult,
} from './marketplace';
import type { Failure, ReadResult, Success } from './result';

export type Region = Readonly<{ id: string; name: string }>;

export type ListingPhoto = Readonly<{ assetKey: string; description: string }>;

export type Listing = Readonly<{
  id: string;
  title: string;
  description: string;
  categoryId: string;
  condition: Condition;
  price: Money;
  region: Region;
  seller: Readonly<{ id: string; alias: string }>;
  photos: readonly ListingPhoto[];
  status: 'published' | 'closed';
  createdAt: string;
}>;

export type ListingQuery = MarketplaceQuery & Readonly<{ search: string }>;

export interface ListingsService {
  browseListings(query: ListingQuery, signal?: AbortSignal): Promise<PageResult<Listing>>;
  getListing(
    id: string,
    signal?: AbortSignal,
  ): Promise<ReadResult<Listing> | Failure<'not_available'>>;
  listMyListings(signal?: AbortSignal): Promise<OwnerRead<readonly Listing[]>>;
  listPhotoFixtures(signal?: AbortSignal): Promise<ReadResult<readonly ListingPhoto[]>>;
  publishListing(input: ListingInput, operationKey: string): Promise<WriteResult>;
  closeListing(id: string): Promise<WriteResult>;
}

export interface SavedService {
  listSaved(
    signal?: AbortSignal,
  ): Promise<ReadResult<readonly Listing[]> | Failure<'unauthenticated'>>;
  setSaved(
    listingId: string,
    desired: boolean,
  ): Promise<
    Success<boolean> | Failure<'unauthenticated' | 'not_available'> | Failure<'temporary', true>
  >;
}
