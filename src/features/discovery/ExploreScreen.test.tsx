import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { CatalogScenario } from '@/services/contracts/demo';
import { createMockServices } from '@/services/mock/createMockServices';
import { ThemeProvider } from '@/ui/theme';
import { ExploreScreen } from './ExploreScreen';

const viewport = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

function explore(scenario: CatalogScenario) {
  const services = createMockServices();
  services.controls.selectScenario(scenario);
  const snapshot = services.getSnapshot();

  return (
    <SafeAreaProvider initialMetrics={viewport}>
      <ThemeProvider>
        <ExploreScreen
          catalog={snapshot.catalog}
          listings={snapshot.listings}
          marketRevision={snapshot.marketRevision}
          session={{ ...snapshot, ...services.controls }}
          onOpenListing={jest.fn()}
          onOpenSaved={jest.fn()}
          onOpenWanted={jest.fn()}
          onOpenCreate={jest.fn()}
          onSignOut={services.controls.signOut}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

test('shows the discovery feed after a typed failure and retry', async () => {
  await render(explore('temporary-read'));

  expect(await screen.findByText('Couldn’t load listings.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByText('Compact digital camera')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
});

test('ignores a superseded slow feed response', async () => {
  jest.useFakeTimers();

  try {
    const view = await render(explore('slow-read'));
    expect(screen.getByText('Loading listings…')).toBeOnTheScreen();

    await view.rerender(explore('empty-results'));
    await act(() => jest.advanceTimersByTimeAsync(1200));

    expect(screen.getByText('No listings are available yet.')).toBeOnTheScreen();
    expect(screen.queryByText('Compact digital camera')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
