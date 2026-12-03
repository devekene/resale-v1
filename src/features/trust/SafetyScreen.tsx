import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { DraftFrame, writeMessages } from '@/features/marketplace/DraftFrame';
import { SelectionField } from '@/features/shared/SelectionField';
import { useRead } from '@/features/shared/useRead';
import {
  reportNoteLimit,
  reportReasons,
  type ReportInput,
  type ReportReason,
  type TrustService,
  type TrustTarget,
} from '@/services/contracts/trust';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { TextField } from '@/ui/TextField';
import { useTheme } from '@/ui/theme';
import { radii, spacing, typography } from '@/ui/tokens';
import type { SafetyAction } from './SafetyActions';

const reasonChoices = Object.entries(reportReasons).map(([id, name]) => ({ id, name }));

export function SafetyScreen({
  action,
  target,
  trust,
  privacyRevision,
  onBack,
}: {
  action: SafetyAction;
  target: TrustTarget;
  trust: TrustService;
  privacyRevision: number;
  onBack: () => void;
}) {
  const { id, kind } = target;
  const read = useCallback(
    (signal: AbortSignal) => trust.getSubject({ id, kind }, signal),
    [id, kind, trust],
  );
  const { result, retry } = useRead(read, { scope: String(privacyRevision) });
  const [blocked, setBlocked] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function confirmBlock(personId: string) {
    if (pending.current) return;
    pending.current = true;
    setBlocking(true);
    setError('');
    try {
      const receipt = await trust.blockPerson(personId, target);
      if (receipt.ok) {
        setBlocked(true);
        AccessibilityInfo.announceForAccessibility('Person blocked in this demo');
      } else {
        setError(writeMessages[receipt.error.code]);
      }
    } catch {
      setError('Couldn’t confirm the block. Try again.');
    } finally {
      pending.current = false;
      setBlocking(false);
    }
  }

  if (blocked) {
    return (
      <Screen>
        <Heading>Person blocked in this demo</Heading>
        <Button primary onPress={onBack}>
          Done
        </Button>
      </Screen>
    );
  }
  if (result?.ok && action === 'report')
    return <ReportDraft target={target} trust={trust} onBack={onBack} />;

  return (
    <Screen>
      <Button disabled={blocking} onPress={onBack}>
        Back
      </Button>
      {!result || blocking ? (
        <ScreenState busy>{blocking ? 'Blocking…' : 'Checking availability…'}</ScreenState>
      ) : !result.ok ? (
        result.error.retryable ? (
          <>
            <Heading section>Couldn’t load this action</Heading>
            <Button onPress={retry}>Try again</Button>
          </>
        ) : (
          <Heading section>Safety action unavailable</Heading>
        )
      ) : (
        <>
          <Heading>Block {result.data.person.alias}?</Heading>
          <ScreenState>
            You’ll both stop seeing each other’s listings, requests, and offers when signed in to
            the demo.
          </ScreenState>
          {!!error && <ScreenState>{error}</ScreenState>}
          <Button
            primary
            onPress={() => void confirmBlock(result.data.person.id)}
          >{`Confirm block ${result.data.person.alias}`}</Button>
          <Button onPress={onBack}>Cancel</Button>
        </>
      )}
    </Screen>
  );
}

function isReportReason(value: string): value is ReportReason {
  return Object.hasOwn(reportReasons, value);
}

function ReportDraft({
  target,
  trust,
  onBack,
}: {
  target: TrustTarget;
  trust: TrustService;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [review, setReview] = useState(false);
  const validReason = isReportReason(reason) ? reason : undefined;

  function prepare(): ReportInput | string {
    if (!validReason) return 'Choose a reason for the report.';
    const trimmed = note.trim();
    return { reason: validReason, ...(trimmed && { note: trimmed }) };
  }

  return (
    <DraftFrame
      title={`Report ${target.kind}`}
      action="Submit demo report"
      completed="Report recorded for the demo"
      viewLabel="Done"
      dirty={Boolean(reason || note)}
      ready={review}
      onBack={onBack}
      onView={onBack}
      prepare={prepare}
      write={(input, key) => trust.submitReport(target, input, key)}
      renderReceipt={({ id }) => <ScreenState>Reference {id}</ScreenState>}
    >
      {(locked) =>
        review && validReason ? (
          <View
            style={[styles.review, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Heading section>Review your report</Heading>
            <Text style={[typography.body, { color: colors.text }]}>
              {reportReasons[validReason]}
            </Text>
            {note.trim() ? (
              <Text style={[typography.body, { color: colors.text }]}>{note.trim()}</Text>
            ) : null}
            <ScreenState>Reports are private demo records.</ScreenState>
            <Button disabled={locked} onPress={() => setReview(false)}>
              Edit report
            </Button>
          </View>
        ) : (
          <>
            <SelectionField
              label="Reason"
              options={reasonChoices}
              value={reason}
              onChange={setReason}
              disabled={locked}
            />
            <TextField
              label="Note (optional)"
              value={note}
              onChangeText={setNote}
              maxLength={reportNoteLimit}
              multiline
              disabled={locked}
            />
            <Button disabled={!validReason} onPress={() => setReview(true)}>
              Review report
            </Button>
          </>
        )
      }
    </DraftFrame>
  );
}

const styles = StyleSheet.create({
  review: { borderWidth: 1, borderRadius: radii.card, padding: spacing.md, gap: spacing.sm },
});
