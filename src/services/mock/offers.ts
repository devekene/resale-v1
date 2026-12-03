import { isMarketplaceId, isMarketplaceMoney, marketplaceLimits } from '@/domain/marketplace';
import type { CatalogScenario } from '@/services/contracts/demo';
import type { OffersService } from '@/services/contracts/marketplace';
import type { DemoPersona } from '@/services/contracts/session';
import { newestFirst, offerKey, type MockMarket } from './marketState';
import { createMarketWrites, invalid, unauthenticated, unavailable } from './marketWrites';
import { createMockRead } from './reads';
import { areBlocked, canSeeRequest } from './visibility';

const closed = { ok: false, error: { code: 'closed', retryable: false } } as const;

export function createMockOffers(
  scenario: CatalogScenario,
  market: MockMarket,
  getViewer: () => DemoPersona | null,
  onChange: () => void,
): OffersService {
  const incoming = createMockRead(scenario);
  const outgoing = createMockRead(scenario);
  const sent = createMockRead(scenario);
  const write = createMarketWrites(market, scenario, onChange);
  let closeBeforeOffer = scenario === 'closed-or-duplicate';

  return {
    async sendOffer(requestId, input, operationKey) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const request = isMarketplaceId(requestId) ? market.requests.get(requestId) : undefined;
      if (!request || areBlocked(market, viewer.id, request.requester.id)) return unavailable;
      if (request.requester.id === viewer.id) {
        return { ok: false, error: { code: 'own_request', retryable: false } };
      }

      if (
        !isMarketplaceMoney(input.amount) ||
        (input.note !== undefined && typeof input.note !== 'string') ||
        (input.listingId !== undefined && !isMarketplaceId(input.listingId))
      )
        return invalid;

      const note = input.note?.trim();
      if (note && note.length > marketplaceLimits.note) return invalid;

      const key = offerKey(requestId, viewer.id);
      return write(
        'sendOffer',
        viewer,
        operationKey,
        [requestId, input.amount.minor, note || null, input.listingId],
        () => {
          if (request.status !== 'open') return closed;
          if (market.offers.has(key)) {
            return { ok: false, error: { code: 'duplicate', retryable: false } };
          }
          if (input.listingId) {
            const listing = market.listings.get(input.listingId);
            if (!listing || listing.status !== 'published' || listing.seller.id !== viewer.id)
              return unavailable;
          }
          if (closeBeforeOffer) {
            closeBeforeOffer = false;
            market.requests.set(request.id, { ...request, status: 'closed' });
            onChange();
            return closed;
          }
          const created = market.allocate('offer');
          market.offers.set(key, {
            ...created,
            requestId,
            sender: viewer,
            amount: { ...input.amount },
            ...(note && { note }),
            ...(input.listingId && { listingId: input.listingId }),
          });
          return { ok: true, data: { id: created.id } };
        },
        ({ id }) =>
          [...market.offers.values()].some(
            (offer) =>
              offer.id === id &&
              offer.sender.id === viewer.id &&
              canSeeRequest(market, viewer.id, offer.requestId),
          ),
      );
    },

    async listIncomingOffers(requestId, signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      if (
        !isMarketplaceId(requestId) ||
        market.requests.get(requestId)?.requester.id !== viewer.id
      ) {
        return unavailable;
      }
      const result = await incoming(() => undefined, signal);
      if (!result.ok) return result;
      if (getViewer()?.id !== viewer.id) return unavailable;
      return {
        ok: true,
        data: [...market.offers.values()]
          .filter(
            (offer) =>
              offer.requestId === requestId && !areBlocked(market, viewer.id, offer.sender.id),
          )
          .sort(newestFirst),
      };
    },

    async getMyOffer(requestId, signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      if (!isMarketplaceId(requestId) || !canSeeRequest(market, viewer.id, requestId))
        return unavailable;
      const result = await outgoing(() => undefined, signal);
      if (!result.ok) return result;
      return getViewer()?.id === viewer.id && canSeeRequest(market, viewer.id, requestId)
        ? { ok: true, data: market.offers.get(offerKey(requestId, viewer.id)) ?? null }
        : unavailable;
    },

    async listMyOffers(signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const result = await sent(() => undefined, signal);
      if (!result.ok) return result;
      if (getViewer()?.id !== viewer.id) return unavailable;
      return {
        ok: true,
        data: [...market.offers.values()]
          .filter(
            ({ sender, requestId }) =>
              sender.id === viewer.id && canSeeRequest(market, viewer.id, requestId),
          )
          .sort(newestFirst)
          .flatMap(({ id, requestId, amount }) => {
            const request = market.requests.get(requestId);
            return request ? [{ id, requestId, requestTitle: request.title, amount }] : [];
          }),
      };
    },
  };
}
