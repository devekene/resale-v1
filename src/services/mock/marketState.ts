import type { Offer, Receipt } from '@/services/contracts/marketplace';
import type { ReportInput, ReportReceipt, TrustTarget } from '@/services/contracts/trust';
import { fixtureListings } from './listingFixtures';
import { fixtureRequests } from './wantedFixtures';

export function createMockMarket() {
  let serial = 0;
  let reportSerial = 0;
  let blockSerial = 0;
  const timestamp = (seconds: number) =>
    new Date(Date.UTC(2026, 10, 30, 12, 0, seconds)).toISOString();
  return {
    listings: new Map(fixtureListings.map((listing) => [listing.id, listing])),
    requests: new Map(fixtureRequests.map((request) => [request.id, request])),
    offers: new Map<string, Offer>(),
    reports: new Map<
      string,
      ReportReceipt & ReportInput & { reporterId: string; target: TrustTarget }
    >(),
    blocks: new Map<string, { id: string; createdAt: string; actorId: string; otherId: string }>(),
    writes: new Map<string, { fingerprint: string; receipt: Receipt }>(),
    allocate(kind: 'listing' | 'request' | 'offer') {
      serial += 1;
      return {
        id: `${kind}_demo_${serial}`,
        createdAt: timestamp(serial),
      };
    },
    allocateReport() {
      reportSerial += 1;
      return { id: `report_demo_${reportSerial}`, createdAt: timestamp(reportSerial) };
    },
    allocateBlock() {
      blockSerial += 1;
      return { id: `block_demo_${blockSerial}`, createdAt: timestamp(blockSerial) };
    },
  };
}

export type MockMarket = ReturnType<typeof createMockMarket>;

export function newestFirst<T extends { id: string; createdAt: string }>(a: T, b: T) {
  return b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id);
}

export function offerKey(requestId: string, senderId: string) {
  return `${requestId}/${senderId}`;
}
