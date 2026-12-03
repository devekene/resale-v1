import { useCallback } from 'react';
import type { SavedService } from '@/services/contracts/listings';
import type { DemoPersona, SessionService } from '@/services/contracts/session';
import { useRead } from '@/features/shared/useRead';

export type SavedSession = Readonly<{
  saved: SavedService;
  savedRevision: number;
  privacyRevision: number;
  blockedPersonIds: ReadonlySet<string>;
  viewer: DemoPersona | null;
  personas: readonly DemoPersona[];
  signInAs: SessionService['signInAs'];
}>;

export function useSavedSession({ saved, savedRevision, privacyRevision, viewer }: SavedSession) {
  const read = useCallback((signal: AbortSignal) => saved.listSaved(signal), [saved]);
  const { result, retry } = useRead(read, {
    enabled: Boolean(viewer),
    scope: String(privacyRevision),
    revision: savedRevision,
  });
  return { result, retry };
}
