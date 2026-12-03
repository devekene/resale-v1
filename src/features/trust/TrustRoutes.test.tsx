import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import * as root from '../../../app/_layout';
import Explore from '../../../app/explore';
import Index from '../../../app/index';
import Internal from '../../../app/internal';
import Listing from '../../../app/listings/[listingId]';
import Activity from '../../../app/my-activity';
import Safety from '../../../app/safety';
import Saved from '../../../app/saved';
import Incoming from '../../../app/wanted/[requestId]/offers';
import Request from '../../../app/wanted/[requestId]/index';
import Offer from '../../../app/wanted/[requestId]/offer';
import Wanted from '../../../app/wanted/index';

const routes = {
  _layout: root,
  index: Index,
  explore: Explore,
  internal: Internal,
  'listings/[listingId]': Listing,
  'my-activity': Activity,
  safety: Safety,
  saved: Saved,
  'wanted/[requestId]/offers': Incoming,
  'wanted/[requestId]/index': Request,
  'wanted/[requestId]/offer': Offer,
  'wanted/index': Wanted,
};

async function press(name: string | RegExp) {
  await fireEvent.press(await screen.findByRole('button', { name }));
}

test('reviews and retries a report, hides the blocked listing and resets the demo', async () => {
  const app = await renderRouter(routes);
  await press('Demo controls');
  await press('Lose the next report response');
  await fireEvent.changeText(screen.getByLabelText('Search listings'), 'camera');
  await press(/^Compact digital camera,/);
  await press('Report listing');
  await press('Back');
  expect(await screen.findByRole('header', { name: 'Compact digital camera' })).toBeOnTheScreen();
  await press('Report listing');
  await press('Ada');
  await press('Misleading content');
  await fireEvent.changeText(screen.getByLabelText('Note (optional)'), 'Synthetic example only.');
  await press('Review report');
  expect(screen.getByText('Synthetic example only.')).toBeOnTheScreen();
  await press('Submit demo report');
  expect(
    await screen.findByText('The response was interrupted. Retry to check the result.'),
  ).toBeOnTheScreen();
  await press('Retry submission');
  expect(
    await screen.findByRole('header', { name: 'Report recorded for the demo' }),
  ).toBeOnTheScreen();
  expect(screen.getByText('Reference report_demo_1')).toBeOnTheScreen();
  await press('Done');
  expect(screen.queryByText('Synthetic example only.')).toBeNull();

  await press('Save Compact digital camera');
  await press('Block Tola');
  await press('Cancel');
  expect(await screen.findByRole('header', { name: 'Compact digital camera' })).toBeOnTheScreen();
  await press('Block Tola');
  await press('Confirm block Tola');
  expect(
    await screen.findByRole('header', { name: 'Person blocked in this demo' }),
  ).toBeOnTheScreen();
  await press('Done');
  expect(await screen.findByRole('header', { name: 'Listing unavailable' })).toBeOnTheScreen();
  await press('Back to browsing');
  expect(await screen.findByText('No listings match your search.')).toBeOnTheScreen();
  await press('Saved');
  expect(await screen.findByText('No saved listings yet.')).toBeOnTheScreen();
  await press('Back to browsing');

  await press('Demo controls');
  await press('Reset demo');
  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();
  expect(app.getPathname()).toBe('/explore');
  expect(screen.getByLabelText('Search listings')).toHaveProp('value', '');
  expect(screen.queryByRole('button', { name: 'Sign out of demo (Ada)' })).toBeNull();
});

test('drops the old persona’s private stack entries and keeps Wanted filters', async () => {
  const app = await renderRouter(routes);
  await press('Wanted');
  await press('Lagos');
  await press('My activity');
  await press('Ada');
  await press('Back');
  await act(() => router.push('/wanted/request_chair/offers'));
  expect(await screen.findByText('No offers yet.')).toBeOnTheScreen();
  await act(() => router.push('/my-activity'));
  await press('Switch demo persona');
  await press('Tola');
  expect(await screen.findByText('Demo persona · Tola')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Office chair · Open' })).toBeNull();
  await press('Back');
  expect(app.getPathname()).toBe('/wanted');
  expect(screen.getByRole('button', { name: 'Lagos', selected: true })).toBeOnTheScreen();
});

test('reports and blocks from a received offer and refreshes incoming immediately', async () => {
  const app = await renderRouter(routes);
  await press('Wanted');
  await press(/^Office chair, Lagos/);
  await press('Report request');
  expect(await screen.findByRole('header', { name: 'Demo sign-in' })).toBeOnTheScreen();
  await press('Back');
  await press('Send an offer');
  await press('Tola');
  await fireEvent.changeText(await screen.findByLabelText('Offer amount (NGN)'), '48000');
  await press('Send demo offer');
  await press('Back to request');
  await press('Back');
  await press('My activity');
  await press('Switch demo persona');
  await press('Ada');
  await press('Office chair · Open');
  await press('Incoming offers');
  await press('Report offer from Tola');
  await press('Suspected scam');
  await press('Review report');
  await press('Submit demo report');
  expect(
    await screen.findByRole('header', { name: 'Report recorded for the demo' }),
  ).toBeOnTheScreen();
  await press('Done');
  expect(app.getPathname()).toBe('/wanted/request_chair/offers');
  await press('Block Tola');
  await press('Confirm block Tola');
  await press('Done');
  expect(await screen.findByText('No offers yet.')).toBeOnTheScreen();
  expect(screen.queryByText('From Tola')).toBeNull();
  await act(() => router.push('/safety?action=report&kind=offer&targetId=offer_demo_1'));
  expect(
    await screen.findByRole('header', { name: 'Safety action unavailable' }),
  ).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Review report' })).toBeNull();
});
