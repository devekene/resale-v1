import type { Listing } from '@/services/contracts/listings';

import { abuja, lagos } from './taxonomy';
const seller = { id: 'person_seller', alias: 'Tola' };
const other = { id: 'person_other', alias: 'Sam' };
const buyer = { id: 'person_buyer', alias: 'Ada' };

function ngn(minor: number) {
  return { minor, currency: 'NGN' };
}

export const fixtureListings: readonly Listing[] = [
  {
    id: 'listing_camera',
    title: 'Compact digital camera',
    description:
      'A pocket-sized camera with a working flash and a few scuffs on the body. Includes the battery and charger.',
    categoryId: 'category_electronics',
    condition: 'good',
    price: ngn(8_500_000),
    region: lagos,
    seller,
    photos: [{ assetKey: 'camera', description: 'Silver compact camera resting on cream canvas' }],
    status: 'published',
    createdAt: '2026-11-28T10:00:00Z',
  },
  {
    id: 'listing_lamp',
    title: 'Adjustable desk lamp',
    description: 'An olive metal lamp with a movable arm. The base has some marks from daily use.',
    categoryId: 'category_home',
    condition: 'fair',
    price: ngn(1_200_000),
    region: abuja,
    seller: other,
    photos: [{ assetKey: 'lamp', description: 'Olive-green anglepoise lamp on a wooden desk' }],
    status: 'published',
    createdAt: '2026-11-27T10:00:00Z',
  },
  {
    id: 'listing_headphones',
    title: 'Wireless over-ear headphones',
    description: 'Comfortable headphones with soft ear cushions and a foldable headband.',
    categoryId: 'category_electronics',
    condition: 'good',
    price: ngn(4_600_000),
    region: abuja,
    seller,
    photos: [{ assetKey: 'headphones', description: 'Graphite headphones resting on grey linen' }],
    status: 'published',
    createdAt: '2026-11-26T10:00:00Z',
  },
  {
    id: 'listing_stool',
    title: 'Solid oak stool',
    description: 'A compact wooden stool with a rounded seat and a visible natural grain.',
    categoryId: 'category_home',
    condition: 'good',
    price: ngn(2_400_000),
    region: lagos,
    seller: buyer,
    photos: [{ assetKey: 'stool', description: 'Small rounded oak stool on a light studio floor' }],
    status: 'published',
    createdAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'listing_ceramics',
    title: 'Pair of ceramic mugs',
    description: 'Two hand-finished mugs with a speckled glaze and generous handles.',
    categoryId: 'category_home',
    condition: 'like_new',
    price: ngn(800_000),
    region: lagos,
    seller: other,
    photos: [{ assetKey: 'ceramics', description: 'Two speckled cream mugs on an oak counter' }],
    status: 'published',
    createdAt: '2026-11-24T10:00:00Z',
  },
  {
    id: 'listing_radio',
    title: 'Portable radio',
    description:
      'A small battery-powered radio with a working FM tuner and scratches on the casing.',
    categoryId: 'category_electronics',
    condition: 'fair',
    price: ngn(950_000),
    region: lagos,
    seller: buyer,
    photos: [],
    status: 'published',
    createdAt: '2026-11-23T10:00:00Z',
  },
];
