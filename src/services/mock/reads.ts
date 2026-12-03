import type { CatalogScenario } from '@/services/contracts/demo';
import type { ReadResult } from '@/services/contracts/result';

export function createMockRead(scenario: CatalogScenario) {
  let failNext = scenario === 'temporary-read';

  return async function read<T>(data: () => T, signal?: AbortSignal): Promise<ReadResult<T>> {
    const aborted = { ok: false, error: { code: 'aborted', retryable: false } } as const;
    if (signal?.aborted) return aborted;
    if (failNext) {
      failNext = false;
      return { ok: false, error: { code: 'temporary', retryable: true } };
    }

    if (scenario === 'slow-read') {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(finish, 1200);

        function finish() {
          clearTimeout(timer);
          signal?.removeEventListener('abort', finish);
          resolve();
        }

        signal?.addEventListener('abort', finish, { once: true });
      });
      if (signal?.aborted) return aborted;
    }

    return { ok: true, data: data() };
  };
}
