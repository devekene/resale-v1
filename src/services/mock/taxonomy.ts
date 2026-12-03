import type { Category } from '@/services/contracts/catalog';
import type { Region } from '@/services/contracts/listings';

export const fixtureCategories: readonly Category[] = [
  { id: 'category_electronics', name: 'Electronics' },
  { id: 'category_home', name: 'Home and living' },
  { id: 'category_books', name: 'Books' },
];

export const lagos = { id: 'region_lagos', name: 'Lagos' };
export const abuja = { id: 'region_abuja', name: 'Abuja' };
export const fixtureRegions: readonly Region[] = [lagos, abuja];
