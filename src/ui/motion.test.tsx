import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import { MotionProvider, useMotion } from './motion';

function MotionProbe() {
  const { duration } = useMotion();
  return <Text>{`${duration.transition} ms`}</Text>;
}

afterEach(() => jest.restoreAllMocks());

test('uses the reduced-motion fallback until a preference is known and ignores a stale initial read', async () => {
  let resolveInitial: (enabled: boolean) => void = () => {};
  const initialPreference = new Promise<boolean>((resolve) => {
    resolveInitial = resolve;
  });
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockReturnValue(initialPreference);
  const remove = jest.fn();
  const subscribe = jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove });
  const view = await render(
    <MotionProvider>
      <MotionProbe />
    </MotionProvider>,
  );

  expect(screen.getByText('0 ms')).toBeOnTheScreen();
  const [event, handler] = subscribe.mock.lastCall ?? [];
  expect(event).toBe('reduceMotionChanged');
  expect(handler).toBeDefined();
  const onChange = handler as (enabled: boolean) => void;

  await act(() => onChange(false));
  expect(screen.getByText('250 ms')).toBeOnTheScreen();

  await act(() => resolveInitial(true));
  expect(screen.getByText('250 ms')).toBeOnTheScreen();

  await act(() => onChange(true));
  expect(screen.getByText('0 ms')).toBeOnTheScreen();

  await view.unmount();
  expect(remove).toHaveBeenCalledTimes(1);
});
