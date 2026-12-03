import { isMarketplaceId } from '@/domain/marketplace';
import type { CatalogScenario } from '@/services/contracts/demo';
import type { DemoPersona } from '@/services/contracts/session';
import {
  reportNoteLimit,
  reportReasons,
  type TrustService,
  type TrustTarget,
} from '@/services/contracts/trust';
import type { MockMarket } from './marketState';
import { createMarketWrites, invalid, unauthenticated, unavailable } from './marketWrites';
import { createMockRead } from './reads';
import { areBlocked, blockKey, canSeeListing, canSeeRequest } from './visibility';

function resolveSubject(market: MockMarket, actorId: string, target: TrustTarget) {
  if (!isMarketplaceId(target.id)) return;
  switch (target.kind) {
    case 'listing':
      if (canSeeListing(market, actorId, target.id)) return market.listings.get(target.id)?.seller;
      return;
    case 'request':
      if (canSeeRequest(market, actorId, target.id))
        return market.requests.get(target.id)?.requester;
      return;
    case 'offer': {
      const offer = [...market.offers.values()].find(({ id }) => id === target.id);
      if (
        offer &&
        market.requests.get(offer.requestId)?.requester.id === actorId &&
        !areBlocked(market, actorId, offer.sender.id)
      )
        return offer.sender;
      return;
    }
  }
}

export function createMockTrust(
  scenario: CatalogScenario,
  market: MockMarket,
  getViewer: () => DemoPersona | null,
  onVisibilityChange: () => void,
): TrustService {
  const read = createMockRead(scenario);
  // Reports have no public projection or marketplace invalidation signal.
  const write = createMarketWrites(market, scenario, () => {});

  return {
    async getSubject(target, signal) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const result = await read(() => undefined, signal);
      if (!result.ok) return result;
      const person = resolveSubject(market, viewer.id, target);
      return person && getViewer()?.id === viewer.id && person.id !== viewer.id
        ? { ok: true, data: { person } }
        : unavailable;
    },

    async submitReport(target, input, operationKey) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      const person = resolveSubject(market, viewer.id, target);
      if (!person || person.id === viewer.id) return unavailable;
      if (
        !Object.hasOwn(reportReasons, input.reason) ||
        (input.note !== undefined && typeof input.note !== 'string')
      )
        return invalid;

      const note = input.note?.trim() ?? '';
      if (note.length > reportNoteLimit) return invalid;
      const result = write(
        'submitReport',
        viewer,
        operationKey,
        [target.kind, target.id, input.reason, note],
        () => {
          const { id, createdAt: recordedAt } = market.allocateReport();
          market.reports.set(id, {
            id,
            recordedAt,
            reporterId: viewer.id,
            target: { ...target },
            reason: input.reason,
            note,
          });
          return { ok: true, data: { id } };
        },
        ({ id }) => {
          const record = market.reports.get(id);
          return Boolean(
            record?.reporterId === viewer.id && resolveSubject(market, viewer.id, record.target),
          );
        },
      );
      if (!result.ok) return result;
      const record = market.reports.get(result.data.id);
      return record
        ? { ok: true, data: { id: record.id, recordedAt: record.recordedAt } }
        : unavailable;
    },

    async blockPerson(personId, target) {
      const viewer = getViewer();
      if (!viewer) return unauthenticated;
      if (!isMarketplaceId(personId) || viewer.id === personId) return invalid;

      const key = blockKey(viewer.id, personId);
      const previous = market.blocks.get(key);
      if (previous) return { ok: true, data: { id: previous.id } };
      const person = resolveSubject(market, viewer.id, target);
      if (!person || person.id !== personId) return unavailable;

      const record = market.allocateBlock();
      market.blocks.set(key, { ...record, actorId: viewer.id, otherId: personId });
      onVisibilityChange();
      return { ok: true, data: { id: record.id } };
    },
  };
}
