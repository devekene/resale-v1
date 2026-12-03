import { usePreventRemove } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Alert } from 'react-native';
import type { Receipt, WriteResult } from '@/services/contracts/marketplace';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';

let nextOperation = 0;

export const writeMessages = {
  validation: 'Check the fields and try again.',
  unauthenticated: 'The demo session ended. Go back and sign in.',
  not_available: 'This item or linked listing is unavailable.',
  closed: 'This request has closed and can no longer receive offers.',
  duplicate: 'You already sent an offer for this request.',
  own_request: 'You can’t send an offer on your own request.',
  conflict: 'This draft no longer matches the earlier submission. Reopen it to try again.',
  temporary: 'The response was interrupted. Retry to check the result.',
  unexpected: 'The result couldn’t be confirmed. Try again.',
} satisfies Record<Extract<WriteResult, { ok: false }>['error']['code'], string>;

export function DraftFrame<Input>({
  title,
  action,
  completed,
  viewLabel,
  dirty,
  ready = true,
  onBack,
  onView,
  renderReceipt,
  prepare,
  write,
  children,
}: {
  title: string;
  action: string;
  completed: string;
  viewLabel: string;
  dirty: boolean;
  ready?: boolean;
  onBack: () => void;
  onView: (receipt: Receipt) => void;
  renderReceipt?: (receipt: Receipt) => ReactNode;
  prepare: () => Input | string;
  write: (input: Input, operationKey: string) => Promise<WriteResult>;
  children: (locked: boolean) => ReactNode;
}) {
  const inFlight = useRef(false);
  const [working, setWorking] = useState(false);
  const [uncertain, setUncertain] = useState<{ input: Input; key: string }>();
  const [receipt, setReceipt] = useState<Receipt>();
  const [error, setError] = useState('');
  const [terminal, setTerminal] = useState(false);
  const [discarded, setDiscarded] = useState(false);

  usePreventRemove(!receipt && !discarded && (dirty || working), ({ repeat }) => {
    if (inFlight.current) return;
    Alert.alert('Discard this draft?', 'Your changes to this draft will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      {
        text: 'Discard draft',
        style: 'destructive',
        onPress: () => {
          setDiscarded(true);
          repeat();
        },
      },
    ]);
  });

  async function submit() {
    if (inFlight.current) return;
    const input = uncertain?.input ?? prepare();
    if (typeof input === 'string') {
      setError(input);
      AccessibilityInfo.announceForAccessibility(input);
      return;
    }
    const attempt = uncertain ?? { input, key: `draft_${++nextOperation}` };
    inFlight.current = true;
    setWorking(true);
    setError('');
    try {
      const result = await write(attempt.input, attempt.key);
      if (result.ok) {
        setReceipt(result.data);
        setUncertain(undefined);
        AccessibilityInfo.announceForAccessibility(completed);
      } else {
        const { code, retryable } = result.error;
        setError(writeMessages[code]);
        setUncertain(retryable ? attempt : undefined);
        setTerminal(
          code === 'closed' ||
            code === 'duplicate' ||
            code === 'own_request' ||
            code === 'conflict' ||
            code === 'unauthenticated',
        );
        AccessibilityInfo.announceForAccessibility(writeMessages[code]);
      }
    } catch {
      setUncertain(attempt);
      setError(writeMessages.unexpected);
      AccessibilityInfo.announceForAccessibility(writeMessages.unexpected);
    } finally {
      inFlight.current = false;
      setWorking(false);
    }
  }

  return (
    <Screen form>
      <Button disabled={working} onPress={onBack}>
        Back
      </Button>
      {receipt ? (
        <>
          <Heading>{completed}</Heading>
          {renderReceipt?.(receipt)}
          <Button primary onPress={() => onView(receipt)}>
            {viewLabel}
          </Button>
        </>
      ) : (
        <>
          <Heading>{title}</Heading>
          {children(working || Boolean(uncertain) || terminal)}
          {error ? <ScreenState>{error}</ScreenState> : null}
          {!terminal && (
            <Button
              primary
              disabled={working || (!ready && !uncertain)}
              onPress={() => void submit()}
            >
              {working ? 'Submitting…' : uncertain ? 'Retry submission' : action}
            </Button>
          )}
        </>
      )}
    </Screen>
  );
}
