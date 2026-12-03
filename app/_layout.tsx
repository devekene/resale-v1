import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { AccountHistory } from '@/bootstrap/AccountHistory';
import { AppServicesProvider } from '@/bootstrap/AppServices';
import { ScreenErrorScreen } from '@/bootstrap/ScreenErrorScreen';
import { recordRootReady } from '@/diagnostics/startupPerformance';
import { PhotoOriginsProvider } from '@/features/discovery/PhotoOrigins';
import { MotionProvider, useMotion } from '@/ui/motion';
import { ThemeProvider, useTheme } from '@/ui/theme';

export { StartupErrorScreen as ErrorBoundary } from '@/bootstrap/StartupErrorScreen';

export const unstable_settings = { anchor: 'explore' };

recordRootReady();

export default function RootLayout() {
  return (
    <ThemeProvider>
      <MotionProvider>
        <AppServicesProvider>
          <PhotoOriginsProvider>
            <RootStack />
          </PhotoOriginsProvider>
        </AppServicesProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

function RootStack() {
  const { scheme, colors } = useTheme();
  const { reduceMotion, duration } = useMotion();
  const navigationTheme = useMemo(
    () => ({
      ...(scheme === 'dark' ? DarkTheme : DefaultTheme),
      colors: {
        background: colors.canvas,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.accent,
        notification: colors.danger,
      },
    }),
    [scheme, colors],
  );

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <AccountHistory />
      <Stack
        unstable_screenErrorBoundary={ScreenErrorScreen}
        screenOptions={{
          animation: 'none',
          contentStyle: { backgroundColor: colors.canvas },
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="explore" />
        <Stack.Screen
          name="listings/[listingId]"
          options={
            reduceMotion
              ? { animation: 'none' }
              : { animation: 'fade', animationDuration: duration.transition }
          }
        />
        <Stack.Screen name="saved" />
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen
            name="internal"
            options={
              reduceMotion
                ? { animation: 'none' }
                : { animation: 'fade', animationDuration: duration.transition }
            }
          />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}
