import type { Condition, Money } from '@/domain/listing';
import type { Failure, Page, ReadResult, Success } from './result';
import type { DemoPersona } from './session';

export type MarketplaceFields = Readonly<{
  title: string;
  description: string;
  categoryId: string;
  regionId: string;
}>;

export type ListingInput = MarketplaceFields &
  Readonly<{
    condition: Condition;
    price: Money;
    photoAssetKey: string;
  }>;

export type RequestInput = MarketplaceFields &
  Readonly<{
    minBudget?: Money;
    maxBudget?: Money;
  }>;

export type OfferInput = Readonly<{ amount: Money; note?: string; listingId?: string }>;
export type Receipt = Readonly<{ id: string }>;

export type WriteResult =
  | Success<Receipt>
  | Failure<
      | 'validation'
      | 'unauthenticated'
      | 'not_available'
      | 'closed'
      | 'duplicate'
      | 'own_request'
      | 'conflict'
    >
  | Failure<'temporary' | 'unexpected', true>;

export type OwnerRead<T> = ReadResult<T> | Failure<'unauthenticated' | 'not_available'>;

export type CursorQuery = Readonly<{ pageSize?: number; cursor?: string }>;
export type MarketplaceQuery = CursorQuery & Readonly<{ categoryId?: string; regionId?: string }>;
export type PageResult<T> = ReadResult<Page<T>> | Failure<'conflict', true>;

export type WantedRequest = Omit<RequestInput, 'regionId'> &
  Readonly<{
    id: string;
    region: Readonly<{ id: string; name: string }>;
    requester: DemoPersona;
    status: 'open' | 'closed';
    createdAt: string;
  }>;

export type Offer = OfferInput &
  Readonly<{
    id: string;
    requestId: string;
    sender: DemoPersona;
    createdAt: string;
  }>;

export type SentOffer = Readonly<{
  id: string;
  requestId: string;
  requestTitle: string;
  amount: Money;
}>;

export interface WantedService {
  browseRequests(query: MarketplaceQuery, signal?: AbortSignal): Promise<PageResult<WantedRequest>>;
  getRequest(id: string, signal?: AbortSignal): Promise<OwnerRead<WantedRequest>>;
  listMyRequests(signal?: AbortSignal): Promise<OwnerRead<readonly WantedRequest[]>>;
  publishRequest(input: RequestInput, operationKey: string): Promise<WriteResult>;
  closeRequest(id: string): Promise<WriteResult>;
}

export interface OffersService {
  sendOffer(requestId: string, input: OfferInput, operationKey: string): Promise<WriteResult>;
  listIncomingOffers(requestId: string, signal?: AbortSignal): Promise<OwnerRead<readonly Offer[]>>;
  getMyOffer(requestId: string, signal?: AbortSignal): Promise<OwnerRead<Offer | null>>;
  listMyOffers(signal?: AbortSignal): Promise<OwnerRead<readonly SentOffer[]>>;
}
