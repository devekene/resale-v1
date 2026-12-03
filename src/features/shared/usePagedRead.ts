import { useCallback, useEffect, useRef, useState } from 'react';
import type { CursorQuery, PageResult } from '@/services/contracts/marketplace';
import type { Page } from '@/services/contracts/result';
import { useRead } from './useRead';

export function usePagedRead<T, Q extends CursorQuery>(
  readPage: (query: Q, signal?: AbortSignal) => Promise<PageResult<T>>,
  query: Q,
  revision: number,
) {
  const read = useCallback((signal: AbortSignal) => readPage(query, signal), [readPage, query]);
  const { result, retry } = useRead(read, { revision });
  const base = result?.ok ? result.data : undefined;
  const request = useRef<AbortController>(undefined);
  const [continuation, setContinuation] = useState<{
    base: Page<T>;
    page: Page<T>;
    status: 'loading' | 'ready' | 'error';
  }>();
  const current = continuation && continuation.base === base ? continuation : undefined;
  const page = current?.page ?? base;

  useEffect(() => {
    return () => {
      request.current?.abort();
      request.current = undefined;
    };
  }, [base, revision]);

  async function loadMore() {
    if (!base || !page?.nextCursor || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setContinuation({ base, page, status: 'loading' });
    try {
      const next = await readPage({ ...query, cursor: page.nextCursor }, controller.signal);
      if (controller.signal.aborted) return;
      if (!next.ok && next.error.code === 'conflict') {
        retry();
      } else if (!next.ok) {
        setContinuation({ base, page, status: 'error' });
      } else {
        setContinuation({
          base,
          page: { ...next.data, items: [...page.items, ...next.data.items] },
          status: 'ready',
        });
      }
    } catch {
      if (!controller.signal.aborted) setContinuation({ base, page, status: 'error' });
    } finally {
      if (request.current === controller) request.current = undefined;
    }
  }

  return { result, page, retry, loadMore, pageStatus: current?.status };
}
