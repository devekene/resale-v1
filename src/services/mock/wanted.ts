import { isMarketplaceId, isMarketplaceMoney } from '@/domain/marketplace';
import type { CatalogScenario } from '@/services/contracts/demo';
import type { WantedService } from '@/services/contracts/marketplace';
import type { DemoPersona } from '@/services/contracts/session';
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
import { areBlocked, canSeeRequest } from './visibility';

export function createMockWanted(
  scenario: CatalogScenario,
  market: MockMarket,
  getViewer: () => DemoPersona | null,
  onChange: () => void,
): WantedService {
  const browse = createMockRead(scenario);
  const detail = createMockRead(scenario);
  const owned = createMockRead(scenario);
  const write = createMarketWrites(market, scenario, onChange);

  return {
    async browseRequests(query, signal) {
      const viewerId = getViewer()?.id;
      const result = await browse(() => undefined, signal);
      if (!result.ok) return result;
      if (getViewer()?.id !== viewerId)
        return { ok: false, error: { code: 'aborted', retryable: false } };
      const items =
        scenario === 'empty-results'
          ? []
          : [...market.requests.values()]
              .filter(
                (request) =>
                  request.status === 'open' &&
                  !areBlocked(market, viewerId, request.requester.id) &&
                  (!query.categoryId || query.categoryId === request.categoryId) &&
                  (!query.regionId || query.regionId === request.region.id),
              )
              .sort(newestFirst);
      return paginate(items, query, [
        'wanted',
        viewerId,
        market.blocks.size,
        query.categoryId,
        query.regionId,
      ]);
    },

    async getRequest(id, signal) {
      const viewerId = getViewer()?.id;
      if (!isMarketplaceId(id) || !canSeeRequest(market, viewerId, id)) return unavailable;
      const result = await detail(() => undefined, signal);
      if (!result.ok) return result;
      const request = market.requests.get(id);
      return request && getViewer()?.id === viewerId && canSeeRequest(market, viewerId, id)
        ? { ok: true, data: request }
        : unavailable;
    },

    async listMyRequests(signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const result = await owned(
        () =>
          [...market.requests.values()]
            .filter(({ requester }) => requester.id === viewer.id)
            .sort(newestFirst),
        signal,
      );
      return getViewer()?.id === viewer.id ? result : unavailable;
    },

    async publishRequest(input, operationKey) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const region = validateMarketplaceFields(input);
      const { minBudget, maxBudget } = input;
      if (
        !region ||
        (minBudget && !isMarketplaceMoney(minBudget)) ||
        (maxBudget && !isMarketplaceMoney(maxBudget)) ||
        (minBudget && maxBudget && minBudget.minor > maxBudget.minor)
      )
        return invalid;

      const title = input.title.trim();
      const description = input.description.trim();
      const payload = [
        title,
        description,
        input.categoryId,
        region.id,
        minBudget?.minor,
        maxBudget?.minor,
      ];
      return write(
        'publishRequest',
        viewer,
        operationKey,
        payload,
        () => {
          const created = market.allocate('request');
          market.requests.set(created.id, {
            ...created,
            title,
            description,
            region,
            requester: viewer,
            categoryId: input.categoryId,
            status: 'open',
            ...(minBudget && { minBudget: { ...minBudget } }),
            ...(maxBudget && { maxBudget: { ...maxBudget } }),
          });
          return { ok: true, data: { id: created.id } };
        },
        ({ id }) => market.requests.get(id)?.requester.id === viewer.id,
      );
    },

    async closeRequest(id) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const request = isMarketplaceId(id) ? market.requests.get(id) : undefined;
      if (!request || request.requester.id !== viewer.id) return unavailable;
      if (request.status === 'open') {
        market.requests.set(id, { ...request, status: 'closed' });
        onChange();
      }
      return { ok: true, data: { id } };
    },
  };
}
