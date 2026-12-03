import { createMockServices } from './createMockServices';

test('validates mock personas and leaves an existing session intact on invalid input', () => {
  const services = createMockServices();
  const originalCatalog = services.getSnapshot().catalog;
  expect(services.session.getViewer()).toBeNull();

  expect(services.session.signInAs('person_buyer')).toMatchObject({ ok: true });
  expect(services.session.signInAs('unknown-person')).toEqual({
    ok: false,
    error: { code: 'validation', retryable: false },
  });
  expect(services.session.getViewer()?.id).toBe('person_buyer');
  expect(services.getSnapshot().catalog).toBe(originalCatalog);

  services.session.signOut();
  expect(services.session.getViewer()).toBeNull();
});

test('retry and reset are deterministic and scoped to one composition', async () => {
  const services = createMockServices();
  const independent = createMockServices();
  const listener = jest.fn();
  const unsubscribe = services.subscribe(listener);
  services.session.signInAs('person_seller');
  services.controls.selectScenario('temporary-read');
  const { catalog } = services.getSnapshot();

  expect(await catalog.listCategories()).toMatchObject({
    ok: false,
    error: { code: 'temporary', retryable: true },
  });
  expect(await catalog.listCategories()).toMatchObject({ ok: true });
  expect(await independent.getSnapshot().catalog.listCategories()).toMatchObject({ ok: true });
  expect(independent.session.getViewer()).toBeNull();

  services.controls.reset();
  expect(services.getSnapshot()).toMatchObject({ viewer: null, scenario: 'happy-path' });
  expect(await services.getSnapshot().catalog.listCategories()).toMatchObject({ ok: true });
  expect(listener).toHaveBeenCalledTimes(3);
  unsubscribe();
  services.controls.selectScenario('empty-results');
  expect(listener).toHaveBeenCalledTimes(3);
  expect(await services.getSnapshot().catalog.listCategories()).toEqual({ ok: true, data: [] });
});

test('an aborted slow read clears its timer and resolves immediately', async () => {
  jest.useFakeTimers();
  try {
    const services = createMockServices();
    services.controls.selectScenario('slow-read');
    const request = new AbortController();
    const pending = services.getSnapshot().catalog.listCategories(request.signal);
    expect(jest.getTimerCount()).toBe(1);
    request.abort();
    expect(jest.getTimerCount()).toBe(0);
    expect(await pending).toEqual({ ok: false, error: { code: 'aborted', retryable: false } });
  } finally {
    jest.useRealTimers();
  }
});

test('normalizes search and scopes cursors to the active query and viewer', async () => {
  const services = createMockServices();
  const { listings } = services.getSnapshot();
  const query = { search: '  ', regionId: 'region_lagos', pageSize: 1 };
  const first = await listings.browseListings(query);
  expect(first).toMatchObject({ ok: true, data: { items: [{ id: 'listing_camera' }] } });
  if (!first.ok || !first.data.nextCursor) throw new Error('Expected a continuation cursor');
  const cursor = first.data.nextCursor;

  expect(await listings.browseListings({ ...query, search: '', cursor })).toMatchObject({
    ok: true,
    data: { items: [{ id: 'listing_stool' }] },
  });
  expect(await listings.browseListings({ ...query, search: 'camera', cursor })).toMatchObject({
    ok: false,
    error: { code: 'conflict' },
  });
  expect(
    await listings.browseListings({
      search: ' DIGITAL   Camera ',
      categoryId: 'category_electronics',
    }),
  ).toMatchObject({
    ok: true,
    data: { items: [{ id: 'listing_camera' }] },
  });
  services.controls.signInAs('person_buyer');
  expect(await listings.browseListings({ ...query, cursor })).toMatchObject({
    ok: false,
    error: { code: 'conflict' },
  });
});

test('enforces guest access, idempotent saves, viewer scope and reset', async () => {
  const services = createMockServices();
  const { saved } = services.getSnapshot();
  const id = 'listing_camera';
  expect(await saved.setSaved(id, true)).toMatchObject({ error: { code: 'unauthenticated' } });
  services.controls.signInAs('person_buyer');
  expect(await saved.setSaved('unknown', true)).toMatchObject({ error: { code: 'not_available' } });
  await saved.setSaved(id, true);
  await saved.setSaved(id, true);
  expect(await saved.listSaved()).toMatchObject({ data: [{ id }] });

  services.controls.signInAs('person_other');
  expect(await saved.listSaved()).toEqual({ ok: true, data: [] });
  services.controls.signInAs('person_buyer');
  expect(await saved.listSaved()).toMatchObject({ data: [{ id }] });

  services.controls.reset();
  services.controls.signInAs('person_buyer');
  expect(await services.getSnapshot().saved.listSaved()).toEqual({ ok: true, data: [] });
});
