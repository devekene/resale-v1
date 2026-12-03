import { useRef, useState } from 'react';
import { AccessibilityInfo, type HostInstance } from 'react-native';
import { DemoDialog } from '@/features/shared/DemoDialog';
import type { WriteResult } from '@/services/contracts/marketplace';
import { Button, ScreenState } from '@/ui/primitives';
import { writeMessages } from './DraftFrame';

export function CloseMarketplaceItem({
  kind,
  close,
}: {
  kind: 'listing' | 'request';
  close: () => Promise<WriteResult>;
}) {
  const trigger = useRef<HostInstance>(null);
  const pending = useRef(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const label = kind === 'listing' ? 'Close listing' : 'Close request';

  function dismiss() {
    if (!pending.current) {
      setOpen(false);
      setError('');
    }
  }

  async function confirm() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await close();
      if (result.ok) {
        setOpen(false);
        AccessibilityInfo.announceForAccessibility(
          kind === 'listing' ? 'Listing closed' : 'Request closed',
        );
      } else {
        setError(writeMessages[result.error.code]);
      }
    } catch {
      setError(writeMessages.unexpected);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <Button buttonRef={trigger} onPress={() => setOpen(true)}>
        {label}
      </Button>
      <DemoDialog title={open ? `${label}?` : undefined} onClose={dismiss} returnFocus={trigger}>
        <ScreenState>
          {kind === 'listing'
            ? 'This listing will leave public discovery and Saved.'
            : 'This request will leave Wanted. Existing offers stay available to the buyer and their senders.'}
        </ScreenState>
        {error ? <ScreenState>{error}</ScreenState> : null}
        <Button
          primary
          label={kind === 'listing' ? 'Confirm close listing' : 'Confirm close request'}
          disabled={busy}
          onPress={() => void confirm()}
        >
          {busy ? 'Closing…' : label}
        </Button>
        <Button disabled={busy} onPress={dismiss}>
          Cancel
        </Button>
      </DemoDialog>
    </>
  );
}
