'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export type Theme = 'light' | 'dark';
export type AccentColor =
  | 'amber'
  | 'blue'
  | 'pink'
  | 'rose'
  | 'emerald'
  | 'black';

export const ACCENT_COLORS: { value: AccentColor; label: string; hex: string }[] = [
  { value: 'amber', label: 'Amber', hex: '#F59E0B' },
  { value: 'blue', label: 'Blue', hex: '#6D4AFF' },
  { value: 'pink', label: 'Pink', hex: '#EC4899' },
  { value: 'rose', label: 'Rose', hex: '#F43F5E' },
  { value: 'emerald', label: 'Emerald', hex: '#10B981' },
  { value: 'black', label: 'Black', hex: '#17171C' },
];

const THEME_KEY = 'tms-theme';
const ACCENT_KEY = 'tms-accent';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [accent, setAccentState] = useState<AccentColor>('blue');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(THEME_KEY) as Theme | null;
    const storedAccent = window.localStorage.getItem(
      ACCENT_KEY,
    ) as AccentColor | null;
    const preferredTheme = storedTheme
      ? storedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    setThemeState(preferredTheme);
    if (storedAccent) setAccentState(storedAccent);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-accent', accent);
    window.localStorage.setItem(ACCENT_KEY, accent);
  }, [accent, mounted]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light')),
    [],
  );
  const setAccent = useCallback((next: AccentColor) => setAccentState(next), []);

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, setTheme, accent, setAccent }}
    >
      <div style={{ visibility: mounted ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
