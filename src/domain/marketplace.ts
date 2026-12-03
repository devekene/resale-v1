import type { Money } from './listing';

export const marketplaceCurrency = 'NGN';
export const marketplaceLimits = { title: 80, description: 500, amount: 18, note: 300 } as const;

export function isMarketplaceId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(value);
}

export function isMarketplaceMoney(value: unknown): value is Money {
  return Boolean(
    value &&
    typeof value === 'object' &&
    'currency' in value &&
    'minor' in value &&
    value.currency === marketplaceCurrency &&
    typeof value.minor === 'number' &&
    Number.isSafeInteger(value.minor) &&
    value.minor > 0,
  );
}

export function parseMarketplaceMoney(text: string): Money | undefined {
  const value = text.trim();
  if (value.length > marketplaceLimits.amount || !/^\d+(?:\.\d{1,2})?$/.test(value)) return;
  const [whole, fraction = ''] = value.split('.');
  const money = {
    currency: marketplaceCurrency,
    minor: Number(`${whole}${fraction.padEnd(2, '0')}`),
  };
  return isMarketplaceMoney(money) ? money : undefined;
}

export function isMarketplaceText(value: string, limit: number) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= limit;
}
