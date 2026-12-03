const rootReady = 'resale:root-module-ready';
const catalogLayout = 'resale:first-catalog-layout';
const startupDuration = 'resale:root-to-catalog-layout';

let hasRootMark = false;
let hasCatalogLayout = false;

export function recordRootReady() {
  if (typeof globalThis.performance?.mark !== 'function' || hasRootMark) return;
  performance.mark(rootReady);
  hasRootMark = true;
}

export function recordFirstCatalogLayout() {
  if (hasCatalogLayout) return;
  hasCatalogLayout = true;

  if (typeof globalThis.performance?.mark === 'function') {
    performance.mark(catalogLayout);
    if (hasRootMark) performance.measure?.(startupDuration, rootReady, catalogLayout);
  }

  if (__DEV__) console.info('[Resale] Explore catalog laid out');
}
