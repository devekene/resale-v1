import type { ListingInput, RequestInput } from '@/services/contracts/marketplace';
import { createMockServices } from './createMockServices';

const fields = {
  title: 'Oak office desk',
  description: 'Compact desk with solid legs',
  categoryId: 'category_home',
  regionId: 'region_lagos',
} as const;
const amount = { currency: 'NGN', minor: 1_500_000 };
const offer = { amount, note: 'A demo response' };
const listing: ListingInput = {
  ...fields,
  condition: 'good',
  price: amount,
  photoAssetKey: 'stool',
};
const wanted: RequestInput = { ...fields, minBudget: amount };

test('recovers committed publication and offer receipts across retries without duplicates', async () => {
  const services = createMockServices();
  services.controls.selectScenario('write-response-lost');
  const { wanted: requests, listings, offers } = services.getSnapshot();
  services.session.signInAs('person_buyer');
  expect(await requests.publishRequest(wanted, 'request_key')).toMatchObject({
    error: { code: 'temporary' },
  });
  expect(await requests.publishRequest(wanted, 'request_key')).toEqual({
    ok: true,
    data: { id: 'request_demo_1' },
  });
  expect(
    await requests.publishRequest({ ...wanted, title: 'Different desk' }, 'request_key'),
  ).toMatchObject({ error: { code: 'conflict' } });
  expect(await requests.listMyRequests()).toMatchObject({
    data: [{ id: 'request_demo_1' }, { id: 'request_chair' }, { id: 'request_closed' }],
  });

  services.session.signInAs('person_seller');
  expect(await listings.publishListing(listing, 'listing_key')).toMatchObject({
    error: { code: 'temporary' },
  });
  expect(await listings.publishListing(listing, 'listing_key')).toEqual({
    ok: true,
    data: { id: 'listing_demo_2' },
  });
  expect(
    await offers.sendOffer(
      'request_demo_1',
      { ...offer, listingId: 'listing_demo_2' },
      'offer_key',
    ),
  ).toMatchObject({ error: { code: 'temporary' } });
  services.controls.selectScenario('happy-path');
  const recovered = services.getSnapshot().offers;
  expect(
    await recovered.sendOffer(
      'request_demo_1',
      { ...offer, listingId: 'listing_demo_2' },
      'offer_key',
    ),
  ).toEqual({ ok: true, data: { id: 'offer_demo_3' } });
  expect(await recovered.sendOffer('request_chair', offer, 'offer_key')).toMatchObject({
    error: { code: 'conflict' },
  });
  expect(await recovered.sendOffer('request_demo_1', offer, 'duplicate_key')).toMatchObject({
    error: { code: 'duplicate' },
  });
  expect(await recovered.listIncomingOffers('request_demo_1')).toMatchObject({
    error: { code: 'not_available' },
  });

  services.session.signInAs('person_other');
  expect(await recovered.listIncomingOffers('request_demo_1')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await recovered.getMyOffer('request_demo_1')).toEqual({ ok: true, data: null });
  services.session.signInAs('person_buyer');
  expect(await recovered.listIncomingOffers('request_demo_1')).toMatchObject({
    data: [{ id: 'offer_demo_3', listingId: 'listing_demo_2', sender: { id: 'person_seller' } }],
  });
});

test('enforces validation, ownership, and one offer per sender when operations compete', async () => {
  const services = createMockServices();
  const { wanted: requests, listings, offers } = services.getSnapshot();
  expect(await offers.sendOffer('request_chair', offer, 'guest_key')).toMatchObject({
    error: { code: 'unauthenticated' },
  });
  services.session.signInAs('person_buyer');
  expect(
    await requests.publishRequest({ ...wanted, maxBudget: { ...amount, minor: 1 } }, 'bad_budget'),
  ).toMatchObject({ error: { code: 'validation' } });
  expect(await offers.sendOffer('request_chair', offer, 'self')).toMatchObject({
    error: { code: 'own_request' },
  });

  services.session.signInAs('person_seller');
  expect(await listings.closeListing('listing_lamp')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await requests.closeRequest('request_chair')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(
    await listings.publishListing({ ...listing, photoAssetKey: 'unknown' }, 'bad_photo'),
  ).toMatchObject({ error: { code: 'validation' } });
  expect(
    await offers.sendOffer('request_chair', { ...offer, listingId: 'listing_lamp' }, 'bad_link'),
  ).toMatchObject({ error: { code: 'not_available' } });
  const parallel = await Promise.all([
    offers.sendOffer('request_chair', offer, 'first'),
    offers.sendOffer('request_chair', offer, 'second'),
  ]);
  expect(parallel).toMatchObject([{ ok: true }, { error: { code: 'duplicate' } }]);

  services.session.signInAs('person_buyer');
  expect(await requests.closeRequest('request_chair')).toMatchObject({ ok: true });
  expect(await requests.closeRequest('request_chair')).toMatchObject({ ok: true });
  expect(await offers.listIncomingOffers('request_chair')).toMatchObject({
    data: [{ id: 'offer_demo_1' }],
  });
  services.session.signInAs('person_other');
  expect(await requests.getRequest('request_chair')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await offers.sendOffer('request_chair', offer, 'late')).toMatchObject({
    error: { code: 'closed' },
  });
  services.session.signInAs('person_seller');
  expect(await requests.getRequest('request_chair')).toMatchObject({ data: { status: 'closed' } });
  expect(await offers.getMyOffer('request_chair')).toMatchObject({ data: { id: 'offer_demo_1' } });
  expect(await offers.listMyOffers()).toMatchObject({ data: [{ requestTitle: 'Office chair' }] });
});

test('closure updates public listings and saves, and reset restores the market and write keys', async () => {
  const services = createMockServices();
  const { listings, saved } = services.getSnapshot();
  services.session.signInAs('person_buyer');
  expect(await saved.setSaved('listing_camera', true)).toMatchObject({ ok: true });
  services.session.signInAs('person_seller');
  expect(await listings.closeListing('listing_camera')).toMatchObject({ ok: true });
  expect(await listings.getListing('listing_camera')).toMatchObject({ data: { status: 'closed' } });
  services.session.signInAs('person_buyer');
  expect(await listings.getListing('listing_camera')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await listings.browseListings({ search: 'compact digital camera' })).toEqual({
    ok: true,
    data: { items: [] },
  });
  expect(await saved.listSaved()).toEqual({ ok: true, data: [] });
  expect(await listings.publishListing(listing, 'same_key')).toEqual({
    ok: true,
    data: { id: 'listing_demo_1' },
  });
  services.controls.reset();
  services.session.signInAs('person_buyer');
  const reopened = services.getSnapshot().listings;
  expect(await reopened.getListing('listing_camera')).toMatchObject({
    data: { status: 'published' },
  });
  expect(await reopened.getListing('listing_demo_1')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await reopened.publishListing(listing, 'same_key')).toEqual({
    ok: true,
    data: { id: 'listing_demo_1' },
  });
});
