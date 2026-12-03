export type Condition = 'like_new' | 'good' | 'fair' | 'for_parts';

const conditions: Record<Condition, string> = {
  like_new: 'Like new',
  good: 'Good',
  fair: 'Fair',
  for_parts: 'For parts',
};

export type Money = Readonly<{ minor: number; currency: string }>;

export function formatCondition(condition: Condition) {
  return conditions[condition];
}

export function formatPrice({ minor, currency }: Money) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

export function isCondition(value: unknown): value is Condition {
  return typeof value === 'string' && Object.hasOwn(conditions, value);
}
