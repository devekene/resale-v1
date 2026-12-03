import type { CursorQuery } from '@/services/contracts/marketplace';
import type { Failure, Page, Success } from '@/services/contracts/result';

const staleQuery = { ok: false, error: { code: 'conflict', retryable: true } } as const;

export function paginate<T extends { id: string }>(
  items: readonly T[],
  { pageSize = 12, cursor }: CursorQuery,
  scope: readonly unknown[],
): Success<Page<T>> | Failure<'conflict', true> {
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 48) return staleQuery;

  const makeCursor = (id: string) => encodeURIComponent(JSON.stringify([...scope, pageSize, id]));
  const start =
    cursor === undefined ? 0 : items.findIndex(({ id }) => makeCursor(id) === cursor) + 1;
  if (cursor !== undefined && start === 0) return staleQuery;

  const slice = items.slice(start, start + pageSize);
  const last = slice.at(-1);
  const data =
    last && start + pageSize < items.length
      ? { items: slice, nextCursor: makeCursor(last.id) }
      : { items: slice };
  return { ok: true, data };
}
