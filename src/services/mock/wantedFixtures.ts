import type { WantedRequest } from '@/services/contracts/marketplace';
import { abuja, lagos } from './taxonomy';

const ada = { id: 'person_buyer', alias: 'Ada' };
const sam = { id: 'person_other', alias: 'Sam' };

export const fixtureRequests: readonly WantedRequest[] = [
  {
    id: 'request_chair',
    title: 'Office chair',
    description: 'Looking for a compact adjustable chair for a small desk.',
    categoryId: 'category_home',
    region: lagos,
    requester: ada,
    minBudget: { minor: 4_000_000, currency: 'NGN' },
    maxBudget: { minor: 6_000_000, currency: 'NGN' },
    status: 'open',
    createdAt: '2026-11-28T11:00:00Z',
  },
  {
    id: 'request_speakers',
    title: 'Small desktop speakers',
    description: 'I’m looking for a compact speaker pair for a laptop setup.',
    categoryId: 'category_electronics',
    region: abuja,
    requester: sam,
    maxBudget: { minor: 3_500_000, currency: 'NGN' },
    status: 'open',
    createdAt: '2026-11-27T11:00:00Z',
  },
  {
    id: 'request_closed',
    title: 'Reading lamp',
    description: 'Looking for a small lamp for a reading corner.',
    categoryId: 'category_home',
    region: lagos,
    requester: ada,
    status: 'closed',
    createdAt: '2026-11-26T11:00:00Z',
  },
];
