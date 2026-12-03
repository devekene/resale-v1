import type { OwnerRead, WriteResult } from './marketplace';
import type { Success } from './result';
import type { DemoPersona } from './session';

export type TrustTarget = Readonly<{ kind: 'listing' | 'request' | 'offer'; id: string }>;
export type TrustSubject = Readonly<{ person: DemoPersona }>;
export const reportReasons = {
  misleading: 'Misleading content',
  prohibited: 'Prohibited item',
  scam: 'Suspected scam',
  harassment: 'Harassment',
  other: 'Something else',
} as const;
export type ReportReason = keyof typeof reportReasons;
export const reportNoteLimit = 300;

export type ReportInput = Readonly<{ reason: ReportReason; note?: string }>;
export type ReportReceipt = Readonly<{ id: string; recordedAt: string }>;
export type ReportResult = Exclude<WriteResult, { ok: true }> | Success<ReportReceipt>;

export interface TrustService {
  getSubject(target: TrustTarget, signal?: AbortSignal): Promise<OwnerRead<TrustSubject>>;
  submitReport(
    target: TrustTarget,
    input: ReportInput,
    operationKey: string,
  ): Promise<ReportResult>;
  blockPerson(personId: string, target: TrustTarget): Promise<WriteResult>;
}
