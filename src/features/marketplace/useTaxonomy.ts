import { useCallback } from 'react';
import type { CatalogService } from '@/services/contracts/catalog';
import { useRead } from '@/features/shared/useRead';

export function useTaxonomy(catalog: CatalogService) {
  const readCategories = useCallback(
    (signal: AbortSignal) => catalog.listCategories(signal),
    [catalog],
  );
  const readRegions = useCallback(() => catalog.listRegions(), [catalog]);
  const categories = useRead(readCategories);
  const regions = useRead(readRegions);
  return {
    categories: categories.result?.ok ? categories.result.data : [],
    regions: regions.result?.ok ? regions.result.data : [],
    loading: !categories.result || !regions.result,
    error: [categories.result, regions.result].some((result) => result && !result.ok),
    retry() {
      if (categories.result && !categories.result.ok) categories.retry();
      if (regions.result && !regions.result.ok) regions.retry();
    },
  };
}
