import type { CatalogService } from '@/services/contracts/catalog';
import type { CatalogScenario } from '@/services/contracts/demo';
import { createMockRead } from './reads';
import { fixtureCategories, fixtureRegions } from './taxonomy';

export function createMockCatalog(scenario: CatalogScenario): CatalogService {
  const read = createMockRead(scenario);

  return {
    listCategories: (signal) =>
      read(() => (scenario === 'empty-results' ? [] : fixtureCategories), signal),
    listRegions: async () => ({ ok: true, data: fixtureRegions }),
  };
}
