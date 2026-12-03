export type Failure<Code extends string, Retryable extends boolean = false> = {
  ok: false;
  error: { code: Code; retryable: Retryable };
};

export type Success<Data> = { ok: true; data: Data };

export type Page<T> = Readonly<{ items: readonly T[]; nextCursor?: string }>;

export type ReadResult<T> =
  Success<T> | Failure<'temporary' | 'unexpected', true> | Failure<'aborted'>;
