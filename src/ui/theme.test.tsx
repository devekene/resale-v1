import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text, useColorScheme } from 'react-native';
import { ThemeProvider, useTheme } from './theme';

function ThemeProbe() {
  const { mode, scheme, setMode } = useTheme();
  return (
    <>
      <Text>{`${mode}: ${scheme}`}</Text>
      <Pressable accessibilityRole="button" onPress={() => setMode('light')}>
        <Text>Light</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setMode('system')}>
        <Text>System</Text>
      </Pressable>
    </>
  );
}

afterEach(() => {
  jest.mocked(useColorScheme).mockReturnValue('light');
});

test('system appearance updates live and explicit appearance overrides it until System is selected', async () => {
  const systemScheme = jest.mocked(useColorScheme).mockReturnValue('light');
  const tree = () => (
    <ThemeProvider>
      <ThemeProbe />
    </ThemeProvider>
  );
  const view = await render(tree());

  expect(screen.getByText('system: light')).toBeOnTheScreen();
  systemScheme.mockReturnValue('dark');
  await view.rerender(tree());
  expect(screen.getByText('system: dark')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Light' }));
  expect(screen.getByText('light: light')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'System' }));
  expect(screen.getByText('system: dark')).toBeOnTheScreen();
});
