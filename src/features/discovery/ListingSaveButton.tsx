import { useLayoutEffect, useRef, useState } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';
import type { Listing } from '@/services/contracts/listings';
import { Button, ScreenState } from '@/ui/primitives';
import { DemoPersonaChoices, DemoDialog } from '@/features/shared/DemoDialog';
import type { SavedSession } from './savedSession';

type Intent =
  | { stage: 'sign-in' }
  | { stage: 'confirm' | 'retry' | 'unavailable'; viewerId: string; desired: boolean };

export function ListingSaveButton({
  listing,
  isSaved,
  session,
}: {
  listing: Listing;
  isSaved: boolean | undefined;
  session: SavedSession;
}) {
  const trigger = useRef<HostInstance>(null);
  const pending = useRef(false);
  const [working, setWorking] = useState(false);
  const [intent, setIntent] = useState<Intent>();
  const viewerId = session.viewer?.id;
  const currentViewer = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    currentViewer.current = viewerId;
    return () => {
      currentViewer.current = undefined;
    };
  }, [viewerId]);
  const active = intent?.stage === 'sign-in' || intent?.viewerId === viewerId ? intent : undefined;
  if (intent && !active) setIntent(undefined);

  async function save(desired: boolean) {
    if (!viewerId || pending.current) return;
    pending.current = true;
    setWorking(true);

    try {
      const result = await session.saved.setSaved(listing.id, desired);
      if (viewerId !== currentViewer.current) return;
      if (result.ok) {
        setIntent(undefined);
        AccessibilityInfo.announceForAccessibility(
          desired ? 'Listing saved' : 'Listing removed from saved',
        );
        return;
      }
      setIntent({
        stage: result.error.retryable ? 'retry' : 'unavailable',
        viewerId,
        desired,
      });
    } catch {
      if (viewerId === currentViewer.current) setIntent({ stage: 'retry', viewerId, desired });
    } finally {
      pending.current = false;
      setWorking(false);
    }
  }

  const label = isSaved ? 'Remove from saved' : 'Save';
  const title = {
    'sign-in': 'Sign in to save',
    confirm: 'Save this listing?',
    retry: 'Couldn’t update saved listings',
    unavailable: 'Listing unavailable',
  } as const;

  function close() {
    if (!pending.current) setIntent(undefined);
  }

  return (
    <>
      <Button
        buttonRef={trigger}
        label={isSaved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
        selected={isSaved === true}
        disabled={working || (Boolean(viewerId) && isSaved === undefined)}
        onPress={() => {
          if (viewerId) void save(!isSaved);
          else setIntent({ stage: 'sign-in' });
        }}
      >
        {working ? 'Updating…' : label}
      </Button>
      <DemoDialog title={active && title[active.stage]} returnFocus={trigger} onClose={close}>
        {active?.stage === 'sign-in' && (
          <DemoPersonaChoices
            session={session}
            onSignIn={(id) => setIntent({ stage: 'confirm', viewerId: id, desired: true })}
          />
        )}
        {active?.stage === 'confirm' && (
          <>
            <ScreenState>{listing.title}</ScreenState>
            <Button disabled={working} onPress={() => void save(true)}>
              Confirm save
            </Button>
          </>
        )}
        {active?.stage === 'retry' && (
          <Button disabled={working} onPress={() => void save(active.desired)}>
            Try again
          </Button>
        )}
        {active?.stage === 'unavailable' && (
          <ScreenState>This listing can no longer be saved.</ScreenState>
        )}
        <Button disabled={working} onPress={close}>
          {active?.stage === 'unavailable' ? 'Close' : 'Cancel'}
        </Button>
      </DemoDialog>
    </>
  );
}
