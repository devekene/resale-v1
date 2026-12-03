import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import * as root from '../../../app/_layout';
import ExploreRoute from '../../../app/explore';
import IndexRoute from '../../../app/index';
import InternalRoute from '../../../app/internal';
import ListingRoute from '../../../app/listings/[listingId]';
import SavedRoute from '../../../app/saved';

const routes = {
  _layout: root,
  index: IndexRoute,
  explore: ExploreRoute,
  internal: InternalRoute,
  'listings/[listingId]': ListingRoute,
  saved: SavedRoute,
};

test('restores the search and region after opening a listing and cancelling demo sign-in', async () => {
  const app = await renderRouter(routes);
  await fireEvent.changeText(screen.getByLabelText('Search listings'), 'camera');
  await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Lagos' }));
  await fireEvent.press(await screen.findByRole('button', { name: /^Compact digital camera,/ }));

  expect(await screen.findByRole('header', { name: 'Compact digital camera' })).toBeOnTheScreen();
  expect(app.getPathname()).toBe('/listings/listing_camera');
  await fireEvent.press(screen.getByRole('button', { name: 'Save Compact digital camera' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('header', { name: 'Sign in to save' })).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: 'Back to browsing' }));
  expect(app.getPathname()).toBe('/explore');
  expect(screen.getByLabelText('Search listings')).toHaveProp('value', 'camera');
  expect(screen.getByRole('button', { name: 'Lagos', selected: true })).toBeOnTheScreen();
  expect(screen.queryByText('Adjustable desk lamp')).toBeNull();
});

test('requires explicit confirmation after demo sign-in and isolates saved listings by persona', async () => {
  const app = await renderRouter(routes);
  await fireEvent.press(await screen.findByRole('button', { name: 'Save Compact digital camera' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Ada' }));
  expect(app.getPathname()).toBe('/explore');
  expect(screen.getByRole('header', { name: 'Save this listing?' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));

  await fireEvent.press(screen.getByRole('button', { name: 'Saved' }));
  expect(await screen.findByText('No saved listings yet.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Back to browsing' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Sign out of demo (Ada)' }));

  await fireEvent.press(screen.getByRole('button', { name: 'Save Compact digital camera' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Ada' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Confirm save' }));
  expect(
    await screen.findByRole('button', { name: 'Remove Compact digital camera from saved' }),
  ).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Saved' }));
  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Back to browsing' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Sign out of demo (Ada)' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Saved' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Demo sign-in' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Sam' }));
  expect(await screen.findByText('No saved listings yet.')).toBeOnTheScreen();
});

test('retries a failed save and removes it from Saved', async () => {
  await renderRouter(routes);
  await fireEvent.press(await screen.findByRole('button', { name: 'Demo controls' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Fail the next save' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Save Compact digital camera' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Ada' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Confirm save' }));

  expect(await screen.findByText('Couldn’t update saved listings')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Saved' }));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Remove Compact digital camera from saved' }),
  );
  expect(await screen.findByText('No saved listings yet.')).toBeOnTheScreen();
});

test('returns to Explore from an unavailable direct listing link', async () => {
  const app = await renderRouter(routes, { initialUrl: '/listings/unknown' });
  expect(await screen.findByRole('header', { name: 'Listing unavailable' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Back to browsing' }));
  expect(app.getPathname()).toBe('/explore');
});

test('shows an explicit image fallback and keeps the listing usable', async () => {
  await renderRouter(routes, { initialUrl: '/listings/listing_radio' });
  expect(await screen.findByRole('header', { name: 'Portable radio' })).toBeOnTheScreen();
  expect(screen.getByText('No photo available')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Save Portable radio' })).toBeEnabled();
});

test('preserves the listing detail confirmation through guest sign-in', async () => {
  await renderRouter(routes, { initialUrl: '/listings/listing_camera' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Save Compact digital camera' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Ada' }));
  expect(await screen.findByRole('header', { name: 'Save this listing?' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Confirm save' }));
  expect(
    await screen.findByRole('button', { name: 'Remove Compact digital camera from saved' }),
  ).toBeOnTheScreen();
});
