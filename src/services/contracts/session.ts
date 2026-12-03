import type { Failure, Success } from './result';

export type DemoPersona = Readonly<{ id: string; alias: string }>;

export interface SessionService {
  getViewer(): DemoPersona | null;
  signInAs(personaId: string): Success<DemoPersona> | Failure<'validation'>;
  signOut(): void;
}
