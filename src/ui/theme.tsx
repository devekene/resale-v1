import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { colorThemes } from './tokens';

type ThemeScheme = keyof typeof colorThemes;
export type ThemeMode = 'system' | ThemeScheme;

type Theme = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  scheme: ThemeScheme;
  colors: (typeof colorThemes)[ThemeScheme];
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const scheme = mode === 'system' ? (systemScheme ?? 'light') : mode;
  const theme = useMemo(
    () => ({ mode, setMode, scheme, colors: colorThemes[scheme] }),
    [mode, scheme],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('ThemeProvider is required to use theme tokens.');
  return theme;
}
