import type { CatalogService } from '@/services/contracts/catalog';
import type { CatalogScenario, DemoControls } from '@/services/contracts/demo';
import type { ListingsService, SavedService } from '@/services/contracts/listings';
import type { OffersService, WantedService } from '@/services/contracts/marketplace';
import type { DemoPersona, SessionService } from '@/services/contracts/session';
import type { TrustService } from '@/services/contracts/trust';
import { createMockCatalog } from './catalog';
import { createMockListings, createMockSaved } from './listings';
import { createMockMarket } from './marketState';
import { createMockOffers } from './offers';
import { createMockTrust } from './trust';
import { areBlocked, blockKey } from './visibility';
import { createMockWanted } from './wanted';

const personas: readonly DemoPersona[] = [
  { id: 'person_buyer', alias: 'Ada' },
  { id: 'person_seller', alias: 'Tola' },
  { id: 'person_other', alias: 'Sam' },
];

type Snapshot = Readonly<{
  catalog: CatalogService;
  listings: ListingsService;
  saved: SavedService;
  savedRevision: number;
  wanted: WantedService;
  offers: OffersService;
  marketRevision: number;
  trust: TrustService;
  privacyRevision: number;
  historyRevision: number;
  resetRevision: number;
  blockedPersonIds: ReadonlySet<string>;
  scenario: CatalogScenario;
  viewer: DemoPersona | null;
}>;

export function createMockServices() {
  const listeners = new Set<() => void>();
  const savedByViewer = new Map<string, Set<string>>();
  let market = createMockMarket();
  type Revisions = Pick<
    Snapshot,
    'savedRevision' | 'marketRevision' | 'privacyRevision' | 'historyRevision' | 'resetRevision'
  >;
  let snapshot = compose('happy-path', null, {
    savedRevision: 0,
    marketRevision: 0,
    privacyRevision: 0,
    historyRevision: 0,
    resetRevision: 0,
  });

  function blockedPeople(viewer: DemoPersona | null) {
    return new Set(
      personas.filter(({ id }) => areBlocked(market, viewer?.id, id)).map(({ id }) => id),
    );
  }

  function compose(
    scenario: CatalogScenario,
    viewer: DemoPersona | null,
    revisions: Revisions,
  ): Snapshot {
    const activeMarket = market;
    const getViewer = () => (activeMarket === market ? snapshot.viewer : null);
    const onMarketChange = () => {
      publish({
        ...snapshot,
        marketRevision: snapshot.marketRevision + 1,
        savedRevision: snapshot.savedRevision + 1,
      });
    };
    return {
      ...revisions,
      scenario,
      catalog: createMockCatalog(scenario),
      listings: createMockListings(scenario, activeMarket, getViewer, onMarketChange),
      wanted: createMockWanted(scenario, activeMarket, getViewer, onMarketChange),
      offers: createMockOffers(scenario, activeMarket, getViewer, onMarketChange),
      trust: createMockTrust(scenario, activeMarket, getViewer, () => {
        publish({
          ...snapshot,
          marketRevision: snapshot.marketRevision + 1,
          savedRevision: snapshot.savedRevision + 1,
          privacyRevision: snapshot.privacyRevision + 1,
          blockedPersonIds: blockedPeople(snapshot.viewer),
        });
      }),
      saved: createMockSaved(scenario, activeMarket, savedByViewer, getViewer, () => {
        publish({ ...snapshot, savedRevision: snapshot.savedRevision + 1 });
      }),
      blockedPersonIds: blockedPeople(viewer),
      viewer,
    };
  }

  function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach((listener) => listener());
  }

  function changeViewer(viewer: DemoPersona | null) {
    if (snapshot.viewer?.id === viewer?.id) return;
    publish({
      ...snapshot,
      viewer,
      marketRevision: snapshot.marketRevision + 1,
      savedRevision: snapshot.savedRevision + 1,
      privacyRevision: snapshot.privacyRevision + 1,
      historyRevision: snapshot.historyRevision + Number(Boolean(snapshot.viewer)),
      blockedPersonIds: blockedPeople(viewer),
    });
  }

  const session: SessionService = {
    getViewer: () => snapshot.viewer,
    signInAs(personaId) {
      const persona = personas.find(({ id }) => id === personaId);
      if (!persona) return { ok: false, error: { code: 'validation', retryable: false } };
      changeViewer(persona);
      return { ok: true, data: persona };
    },
    signOut() {
      changeViewer(null);
    },
  };

  const controls: Omit<DemoControls, 'scenario' | 'viewer'> = {
    personas,
    signInAs: session.signInAs,
    signOut: session.signOut,
    selectScenario(scenario) {
      if (scenario === 'blocked-or-forbidden') {
        const actorId = 'person_buyer';
        const otherId = 'person_seller';
        const key = blockKey(actorId, otherId);
        if (!market.blocks.has(key) && !areBlocked(market, actorId, otherId)) {
          market.blocks.set(key, { ...market.allocateBlock(), actorId, otherId });
        }
      }
      publish(
        compose(scenario, snapshot.viewer, {
          savedRevision: snapshot.savedRevision,
          marketRevision: snapshot.marketRevision,
          privacyRevision: snapshot.privacyRevision + 1,
          historyRevision: snapshot.historyRevision,
          resetRevision: snapshot.resetRevision,
        }),
      );
    },
    reset() {
      savedByViewer.clear();
      market = createMockMarket();
      publish(
        compose('happy-path', null, {
          savedRevision: 0,
          marketRevision: 0,
          privacyRevision: snapshot.privacyRevision + 1,
          historyRevision: snapshot.historyRevision,
          resetRevision: snapshot.resetRevision + 1,
        }),
      );
    },
  };

  return {
    session,
    controls,
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
