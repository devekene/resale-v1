import type { ReadResult, Success } from './result';
import type { Region } from './listings';

export type Category = Readonly<{ id: string; name: string }>;

export type CatalogResult = ReadResult<readonly Category[]>;

export interface CatalogService {
  listCategories(signal?: AbortSignal): Promise<CatalogResult>;
  listRegions(): Promise<Success<readonly Region[]>>;
}
