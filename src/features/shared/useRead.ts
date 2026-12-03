import { useEffect, useState } from 'react';
import type { Failure } from '@/services/contracts/result';

export function useRead<T>(
  read: (signal: AbortSignal) => Promise<T>,
  {
    enabled = true,
    scope,
    revision = 0,
  }: {
    enabled?: boolean;
    scope?: string | undefined;
    revision?: number;
  } = {},
) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    read: typeof read;
    attempt: number;
    scope: string | undefined;
    value: T | Failure<'unexpected', true>;
  }>();

  useEffect(() => {
    if (!enabled) return;
    const request = new AbortController();

    function finish(value: T | Failure<'unexpected', true>) {
      if (!request.signal.aborted) setResponse({ read, attempt, scope, value });
    }

    read(request.signal).then(finish, () => {
      finish({ ok: false, error: { code: 'unexpected', retryable: true } });
    });
    return () => request.abort();
  }, [read, enabled, attempt, scope, revision]);

  return {
    result:
      enabled && response?.read === read && response.attempt === attempt && response.scope === scope
        ? response.value
        : undefined,
    retry: () => setAttempt((value) => value + 1),
  };
}
