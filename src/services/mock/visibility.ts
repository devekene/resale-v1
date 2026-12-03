import { offerKey, type MockMarket } from './marketState';

export function blockKey(actorId: string, otherId: string) {
  return `${actorId}/${otherId}`;
}

export function areBlocked(market: MockMarket, viewerId: string | undefined, otherId: string) {
  return Boolean(
    viewerId &&
    (market.blocks.has(blockKey(viewerId, otherId)) ||
      market.blocks.has(blockKey(otherId, viewerId))),
  );
}

export function canSeeListing(market: MockMarket, viewerId: string | undefined, id: string) {
  const listing = market.listings.get(id);
  return Boolean(
    listing &&
    (listing.seller.id === viewerId ||
      (listing.status === 'published' && !areBlocked(market, viewerId, listing.seller.id))),
  );
}

export function canSeeRequest(market: MockMarket, viewerId: string | undefined, id: string) {
  const request = market.requests.get(id);
  return Boolean(
    request &&
    !areBlocked(market, viewerId, request.requester.id) &&
    (request.status === 'open' ||
      (viewerId &&
        (request.requester.id === viewerId || market.offers.has(offerKey(id, viewerId))))),
  );
}
