import { isMarketplaceId, isMarketplaceText, marketplaceLimits } from '@/domain/marketplace';
import type { CatalogScenario } from '@/services/contracts/demo';
import type { MarketplaceFields, Receipt, WriteResult } from '@/services/contracts/marketplace';
import type { DemoPersona } from '@/services/contracts/session';
import type { MockMarket } from './marketState';
import { fixtureCategories, fixtureRegions } from './taxonomy';

export const unauthenticated = {
  ok: false,
  error: { code: 'unauthenticated', retryable: false },
} as const;
export const unavailable = {
  ok: false,
  error: { code: 'not_available', retryable: false },
} as const;
export const invalid = { ok: false, error: { code: 'validation', retryable: false } } as const;

export function validateMarketplaceFields(input: MarketplaceFields) {
  if (
    !isMarketplaceText(input.title, marketplaceLimits.title) ||
    !isMarketplaceText(input.description, marketplaceLimits.description) ||
    !fixtureCategories.some(({ id }) => id === input.categoryId)
  )
    return;

  return fixtureRegions.find(({ id }) => id === input.regionId);
}

type WriteKind = 'publishListing' | 'publishRequest' | 'sendOffer' | 'submitReport';

export function createMarketWrites(
  market: MockMarket,
  scenario: CatalogScenario,
  onChange: () => void,
) {
  const dropped = new Set<WriteKind>();

  return function write(
    kind: WriteKind,
    viewer: DemoPersona,
    operationKey: string,
    payload: readonly unknown[],
    commit: () => WriteResult,
    canReplay: (receipt: Receipt) => boolean,
  ): WriteResult {
    if (!isMarketplaceId(operationKey)) return invalid;
    const key = `${viewer.id}/${kind}/${operationKey}`;
    const fingerprint = JSON.stringify(payload);
    const previous = market.writes.get(key);
    if (previous) {
      if (!canReplay(previous.receipt)) return unavailable;
      if (previous.fingerprint !== fingerprint) {
        return { ok: false, error: { code: 'conflict', retryable: false } };
      }
      return { ok: true, data: previous.receipt };
    }

    const result = commit();
    if (!result.ok) return result;
    market.writes.set(key, { fingerprint, receipt: result.data });
    const losesOperation =
      (scenario === 'write-response-lost' && kind !== 'submitReport') ||
      (scenario === 'report' && kind === 'submitReport');
    const loseResponse = losesOperation && !dropped.has(kind);
    if (loseResponse) dropped.add(kind);
    onChange();
    if (loseResponse) {
      return { ok: false, error: { code: 'temporary', retryable: true } };
    }
    return result;
  };
}
