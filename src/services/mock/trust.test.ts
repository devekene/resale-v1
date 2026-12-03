import { createMockServices } from './createMockServices';
import { createMockMarket } from './marketState';
import { createMockTrust } from './trust';

const listing = { kind: 'listing', id: 'listing_camera' } as const;
const privateReport = { reason: 'misleading', note: 'Synthetic private note.' } as const;
const offerInput = { amount: { currency: 'NGN', minor: 4_500_000 } };

test('records one private report and recovers the same receipt after a lost response', async () => {
  const market = createMockMarket();
  const ada = { id: 'person_buyer', alias: 'Ada' };
  const sam = { id: 'person_other', alias: 'Sam' };
  let viewer: typeof ada | null = null;
  const visibilityChange = jest.fn();
  const trust = createMockTrust('report', market, () => viewer, visibilityChange);

  expect(await trust.submitReport(listing, privateReport, 'report_key')).toMatchObject({
    error: { code: 'unauthenticated' },
  });
  viewer = ada;
  expect(await trust.submitReport(listing, privateReport, 'report_key')).toMatchObject({
    error: { code: 'temporary' },
  });
  const receipt = await trust.submitReport(listing, privateReport, 'report_key');
  expect(receipt).toEqual({
    ok: true,
    data: { id: 'report_demo_1', recordedAt: '2026-11-30T12:00:01.000Z' },
  });
  expect(market.reports.size).toBe(1);
  expect(market.reports.get('report_demo_1')).toMatchObject({
    reporterId: ada.id,
    note: privateReport.note,
  });
  expect(
    await trust.submitReport(listing, { ...privateReport, note: 'Different note' }, 'report_key'),
  ).toMatchObject({ error: { code: 'conflict' } });
  expect(visibilityChange).not.toHaveBeenCalled();

  viewer = sam;
  expect(await trust.getSubject(listing)).toEqual({
    ok: true,
    data: { person: { id: 'person_seller', alias: 'Tola' } },
  });
  expect(await trust.submitReport(listing, privateReport, 'report_key')).toMatchObject({
    data: { id: 'report_demo_2' },
  });
  viewer = ada;
  expect(await trust.blockPerson('person_seller', listing)).toMatchObject({ ok: true });
  expect(await trust.blockPerson('person_seller', listing)).toMatchObject({ ok: true });
  expect(await trust.submitReport(listing, privateReport, 'report_key')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(visibilityChange).toHaveBeenCalledTimes(1);
});

test('blocks across feeds, savings, past offer reads and offer writes without hiding unrelated people', async () => {
  const services = createMockServices();
  const { listings, offers, saved, trust, wanted } = services.getSnapshot();
  services.session.signInAs('person_seller');
  const linkedOffer = await offers.sendOffer(
    'request_chair',
    { ...offerInput, listingId: 'listing_camera' },
    'seller_offer',
  );
  expect(linkedOffer.ok).toBe(true);
  if (!linkedOffer.ok) throw new Error('Expected a seeded test offer');
  const received = { kind: 'offer', id: linkedOffer.data.id } as const;
  services.session.signInAs('person_other');
  expect(await trust.getSubject(received)).toMatchObject({ error: { code: 'not_available' } });
  expect(await offers.sendOffer('request_chair', offerInput, 'other_offer')).toMatchObject({
    ok: true,
  });

  services.session.signInAs('person_buyer');
  await saved.setSaved('listing_camera', true);
  expect(await offers.listIncomingOffers('request_chair')).toMatchObject({
    data: [{ id: 'offer_demo_2' }, { id: received.id }],
  });
  expect(await trust.getSubject(received)).toMatchObject({
    data: { person: { id: 'person_seller' } },
  });
  expect(await trust.blockPerson('person_buyer', listing)).toMatchObject({
    error: { code: 'validation' },
  });
  expect(await trust.blockPerson('person_other', received)).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await trust.blockPerson('person_seller', received)).toMatchObject({ ok: true });
  expect(await trust.getSubject(received)).toMatchObject({ error: { code: 'not_available' } });
  expect(await saved.listSaved()).toEqual({ ok: true, data: [] });
  expect(await saved.setSaved('listing_camera', true)).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await listings.getListing('listing_camera')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await listings.getListing('listing_lamp')).toMatchObject({ ok: true });
  const browse = await listings.browseListings({ search: '' });
  expect(browse.ok ? browse.data.items.map(({ seller }) => seller.id) : []).not.toContain(
    'person_seller',
  );
  expect(await offers.listIncomingOffers('request_chair')).toMatchObject({
    data: [{ sender: { id: 'person_other' } }],
  });

  services.session.signInAs('person_seller');
  expect(await wanted.getRequest('request_chair')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await offers.getMyOffer('request_chair')).toMatchObject({
    error: { code: 'not_available' },
  });
  expect(await offers.listMyOffers()).toEqual({ ok: true, data: [] });
  expect(
    await offers.sendOffer(
      'request_chair',
      { ...offerInput, listingId: 'listing_camera' },
      'seller_offer',
    ),
  ).toMatchObject({ error: { code: 'not_available' } });
  expect(await offers.sendOffer('request_chair', offerInput, 'another_offer')).toMatchObject({
    error: { code: 'not_available' },
  });
  const requests = await wanted.browseRequests({});
  expect(requests).toMatchObject({ data: { items: [{ id: 'request_speakers' }] } });

  services.session.signOut();
  expect(await listings.getListing('listing_camera')).toMatchObject({ ok: true });
  services.controls.reset();
  services.session.signInAs('person_seller');
  expect(services.getSnapshot().blockedPersonIds.size).toBe(0);
  expect(await services.getSnapshot().wanted.getRequest('request_chair')).toMatchObject({
    ok: true,
  });
});

test('in-flight reads recheck visibility after blocking or an account change', async () => {
  jest.useFakeTimers();
  try {
    const services = createMockServices();
    services.session.signInAs('person_buyer');
    services.controls.selectScenario('slow-read');
    const { listings, trust } = services.getSnapshot();
    const pending = listings.getListing('listing_camera');
    const browsing = listings.browseListings({ search: 'camera' });
    await trust.blockPerson('person_seller', listing);
    await jest.advanceTimersByTimeAsync(1200);
    expect(await pending).toMatchObject({ error: { code: 'not_available' } });
    expect(await browsing).toEqual({ ok: true, data: { items: [] } });

    const oldBrowse = listings.browseListings({ search: '' });
    services.session.signInAs('person_other');
    await jest.advanceTimersByTimeAsync(1200);
    expect(await oldBrowse).toMatchObject({ error: { code: 'aborted' } });
  } finally {
    jest.useRealTimers();
  }
});
