import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import * as root from '../../../app/_layout';
import Create from '../../../app/create';
import Explore from '../../../app/explore';
import Index from '../../../app/index';
import Internal from '../../../app/internal';
import Listing from '../../../app/listings/[listingId]';
import NewListing from '../../../app/listings/new';
import Activity from '../../../app/my-activity';
import Saved from '../../../app/saved';
import Wanted from '../../../app/wanted/index';
import Request from '../../../app/wanted/[requestId]/index';
import Offer from '../../../app/wanted/[requestId]/offer';
import Incoming from '../../../app/wanted/[requestId]/offers';
import NewRequest from '../../../app/wanted/new';

const routes = {
  _layout: root,
  index: Index,
  explore: Explore,
  saved: Saved,
  internal: Internal,
  create: Create,
  'my-activity': Activity,
  'listings/[listingId]': Listing,
  'listings/new': NewListing,
  'wanted/index': Wanted,
  'wanted/[requestId]/index': Request,
  'wanted/[requestId]/offer': Offer,
  'wanted/[requestId]/offers': Incoming,
  'wanted/new': NewRequest,
};

async function press(name: string | RegExp) {
  await fireEvent.press(await screen.findByRole('button', { name }));
}
async function fill(label: string, value: string) {
  await fireEvent.changeText(await screen.findByLabelText(label), value);
}
async function fillDraft(title: string) {
  await fill('Title', title);
  await fill('Description', 'Compact enough for a small workspace.');
  await press('Home and living');
  await press('Lagos');
}
async function switchPersona(name: string) {
  await press('Switch demo persona');
  await press(name);
}
async function selectScenario(name: string) {
  await press('Demo controls');
  await press(name);
}

test('publishes a request, recovers an offer, then shows it only to the buyer and its sender', async () => {
  await renderRouter(routes);
  await selectScenario('Lose the next publish and offer responses');
  await press('Wanted');
  await press('Lagos');
  await press('Post a request');
  await press('Back');
  expect(screen.getByRole('button', { name: 'Lagos', selected: true })).toBeOnTheScreen();
  await press('Post a request');
  await press('Ada');
  await fillDraft('Oak workstation');
  await fill('Minimum budget (NGN, optional)', '30000');
  await fill('Maximum budget (NGN, optional)', '50000');
  await press('Publish demo request');
  expect(
    await screen.findByText('The response was interrupted. Retry to check the result.'),
  ).toBeOnTheScreen();
  expect(screen.getByLabelText('Title')).toHaveProp('value', 'Oak workstation');
  expect(screen.getByLabelText('Title')).toBeDisabled();
  await press('Retry submission');
  expect(await screen.findByRole('header', { name: 'Demo request published' })).toBeOnTheScreen();
  await press('View request');
  await press('Incoming offers');
  expect(await screen.findByText('No offers yet.')).toBeOnTheScreen();
  await press('Back');
  await press('Back');

  await press('My activity');
  await switchPersona('Tola');
  await press('Back');
  await press(/^Oak workstation, Lagos/);
  await press('Send an offer');
  await fill('Offer amount (NGN)', '42000');
  await fill('Note (optional)', 'I have a compact oak desk.');
  await press('Link one of my listings');
  await press('Compact digital camera');
  await press('Send demo offer');
  expect(
    await screen.findByText('The response was interrupted. Retry to check the result.'),
  ).toBeOnTheScreen();
  await press('Retry submission');
  await press('Back to request');
  expect(await screen.findByRole('header', { name: 'Your demo offer' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Send an offer' })).toBeNull();
  await press('Back');

  await press('My activity');
  await switchPersona('Ada');
  await press('Oak workstation · Open');
  await press('Incoming offers');
  expect(await screen.findAllByRole('header', { name: 'From Tola' })).toHaveLength(1);
  expect(screen.getByText('I have a compact oak desk.')).toBeOnTheScreen();
  await press('Back');
  await press('Close request');
  await press('Confirm close request');
  expect(await screen.findByText('Lagos · Closed request')).toBeOnTheScreen();
  await press('Incoming offers');
  expect(await screen.findByRole('header', { name: 'From Tola' })).toBeOnTheScreen();
  await press('Back');
  await press('Back');
  await switchPersona('Tola');
  await press(/^Oak workstation · ₦/);
  expect(await screen.findByRole('header', { name: 'Your demo offer' })).toBeOnTheScreen();
  await press('Back');
  await switchPersona('Sam');
  expect(screen.queryByRole('button', { name: /^Oak workstation · ₦/ })).toBeNull();
  await act(() => router.push('/wanted/request_demo_1/offers'));
  expect(await screen.findByRole('header', { name: 'Offers unavailable' })).toBeOnTheScreen();
  expect(screen.queryByText('I have a compact oak desk.')).toBeNull();
});

test('publishes a listing with fixture media and closes it from the owned view', async () => {
  await renderRouter(routes);
  await press('Create');
  await press('List an item');
  await press('Tola');
  await fillDraft('Oak side table');
  await press('Good');
  await fill('Price (NGN)', '12000.50');
  await press('Publish demo listing');
  expect(await screen.findByText('Choose a fixture photo.')).toBeOnTheScreen();
  await press('Small rounded oak stool on a light studio floor');
  await press('Publish demo listing');
  await press('View listing');
  expect(await screen.findByRole('header', { name: 'Oak side table' })).toBeOnTheScreen();
  await press('Back to browsing');
  await press('Back');
  expect(await screen.findByText('Oak side table')).toBeOnTheScreen();
  await press('Create');
  await press('My activity');
  await press('Oak side table · Published');
  await press('Close listing');
  await press('Confirm close listing');
  expect(await screen.findByText('Closed listing')).toBeOnTheScreen();
  await press('Back to browsing');
  expect(await screen.findByRole('button', { name: 'Oak side table · Closed' })).toBeOnTheScreen();
});

test('keeps the draft if Back is cancelled and explains a request closing during submission', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    await renderRouter(routes);
    await selectScenario('Close a request during the next offer');
    await press('Wanted');
    await press(/^Office chair, Lagos/);
    await press('Send an offer');
    await press('Tola');
    await fill('Offer amount (NGN)', '46000');
    await press('Back');
    expect(alert).toHaveBeenCalledWith(
      'Discard this draft?',
      expect.any(String),
      expect.any(Array),
    );
    const choices = alert.mock.calls[0]?.[2];
    await act(() => choices?.find(({ text }) => text === 'Keep editing')?.onPress?.());
    expect(screen.getByLabelText('Offer amount (NGN)')).toHaveProp('value', '46000');
    await press('Send demo offer');
    expect(
      await screen.findByText('This request has closed and can no longer receive offers.'),
    ).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Send demo offer' })).toBeNull();
    await press('Back');
    const discard = alert.mock.calls.at(-1)?.[2]?.find(({ text }) => text === 'Discard draft');
    await act(() => discard?.onPress?.());
    expect(await screen.findByRole('header', { name: 'Request unavailable' })).toBeOnTheScreen();
  } finally {
    alert.mockRestore();
  }
});

test('uses neutral recovery for malformed or unauthorized offer links', async () => {
  await renderRouter(routes, { initialUrl: '/wanted/request_chair/offers' });
  expect(await screen.findByRole('header', { name: 'Offers unavailable' })).toBeOnTheScreen();
  expect(screen.queryByRole('header', { name: 'Incoming offers' })).toBeNull();
});
