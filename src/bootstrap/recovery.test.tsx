import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import * as root from '../../app/_layout';
import ExploreRoute from '../../app/explore';
import IndexRoute from '../../app/index';
import InternalRoute from '../../app/internal';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('a screen failure can retry or go back without resetting the mock viewer', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const app = await renderRouter({
    _layout: root,
    index: IndexRoute,
    explore: ExploreRoute,
    internal: InternalRoute,
  });
  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Demo controls' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Ada' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Test screen recovery' }));

  expect(await screen.findByText('Couldn’t open this screen')).toBeOnTheScreen();
  expect(screen.queryByText('Simulated screen failure')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('button', { name: 'Ada', selected: true })).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Test screen recovery' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Go back' }));
  expect(app.getPathname()).toBe('/explore');
  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();
});

test('a root layout failure can retry from the startup fallback', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  let initialized = false;

  function StartupLayout() {
    if (!initialized) throw new Error('Simulated startup failure');
    return <root.default />;
  }

  await renderRouter({
    _layout: { ...root, default: StartupLayout },
    index: IndexRoute,
    explore: ExploreRoute,
    internal: InternalRoute,
  });

  expect(await screen.findByText('Couldn’t open Resale')).toBeOnTheScreen();
  expect(screen.queryByText('Simulated startup failure')).toBeNull();
  initialized = true;
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();
});
