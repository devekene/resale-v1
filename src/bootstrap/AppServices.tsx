import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { CatalogService } from '@/services/contracts/catalog';
import type { DemoControls } from '@/services/contracts/demo';
import type { ListingsService, SavedService } from '@/services/contracts/listings';
import type { OffersService, WantedService } from '@/services/contracts/marketplace';
import type { TrustService } from '@/services/contracts/trust';
import { createMockServices } from '@/services/mock/createMockServices';

type AppServices = DemoControls & {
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
};

const AppServicesContext = createContext<AppServices | null>(null);

export function AppServicesProvider({ children }: { children: ReactNode }) {
  const [services] = useState(createMockServices);
  const snapshot = useSyncExternalStore(
    services.subscribe,
    services.getSnapshot,
    services.getSnapshot,
  );

  return (
    <AppServicesContext.Provider value={{ ...snapshot, ...services.controls }}>
      {children}
    </AppServicesContext.Provider>
  );
}

export function useAppServices() {
  const services = useContext(AppServicesContext);
  if (!services) throw new Error('App services must be initialized before opening a screen.');
  return services;
}
