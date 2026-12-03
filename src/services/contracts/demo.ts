import type { DemoPersona, SessionService } from './session';

export type CatalogScenario =
  | 'happy-path'
  | 'slow-read'
  | 'empty-results'
  | 'temporary-read'
  | 'temporary-save'
  | 'write-response-lost'
  | 'closed-or-duplicate'
  | 'blocked-or-forbidden'
  | 'report';

export interface DemoControls {
  scenario: CatalogScenario;
  viewer: DemoPersona | null;
  personas: readonly DemoPersona[];
  selectScenario(scenario: CatalogScenario): void;
  signInAs: SessionService['signInAs'];
  signOut: SessionService['signOut'];
  reset(): void;
}
