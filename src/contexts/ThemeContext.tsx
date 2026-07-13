import React, { createContext, useContext, useEffect, useState } from 'react';
import { COLOUR_PALETTES, COLOUR_THEME_IDS } from '../theme/colourPalettes';
import type { ColourThemeId } from '../theme/colourPalettes';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'momentary-theme';
const COLOUR_STORAGE_KEY = 'momentary-colour-theme';

export type Theme = 'light' | 'dark' | 'auto';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** Resolved to 'light' or 'dark' for Tailwind; when theme is 'auto', follows system. */
  resolvedTheme: 'light' | 'dark';
  colourTheme: ColourThemeId;
  setColourTheme: (id: ColourThemeId) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredColourTheme(): ColourThemeId {
  if (typeof window === 'undefined') return 'purple';
  const stored = localStorage.getItem(COLOUR_STORAGE_KEY) as ColourThemeId | null;
  if (stored && COLOUR_THEME_IDS.includes(stored)) return stored;
  return 'purple';
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored === 'dark' || stored === 'light' || stored === 'auto') return stored;
    return 'light';
  });

  const [colourTheme, setColourThemeState] = useState<ColourThemeId>(getStoredColourTheme);

  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    theme === 'auto' ? getSystemTheme() : theme
  );

  useEffect(() => {
    const root = document.documentElement;
    const resolved = theme === 'auto' ? getSystemTheme() : theme;
    setResolvedTheme(resolved);

    root.setAttribute('data-theme', theme);
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const resolved = getSystemTheme();
      setResolvedTheme(resolved);
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(resolved);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [theme]);

  // Apply colour palette to CSS variables. Landing (no user) is always purple; after login use chosen theme.
  useEffect(() => {
    const root = document.documentElement;
    const isLanding = !user;
    const palette = isLanding ? COLOUR_PALETTES.purple : COLOUR_PALETTES[colourTheme];
    const resolved = theme === 'auto' ? getSystemTheme() : theme;
    const gradient = resolved === 'light' ? palette.lightGradient : palette.darkGradient;
    const glows = resolved === 'light' ? palette.lightGlows : palette.darkGlows;

    root.setAttribute('data-colour-theme', isLanding ? 'purple' : colourTheme);
    root.style.setProperty('--bg-gradient-base', gradient);
    root.style.setProperty('--bg-glows', glows);
    root.style.setProperty('--theme-accent', palette.accent);
    root.style.setProperty('--theme-accent-hover', palette.accentHover);
    root.style.setProperty('--theme-accent-text', palette.accentText);
    root.style.setProperty('--theme-landing-overlay', palette.landingOverlay);
    root.style.setProperty('--theme-onboarding-card', palette.onboardingCard);
  }, [user, colourTheme, theme, resolvedTheme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setColourTheme = (id: ColourThemeId) => {
    setColourThemeState(id);
    if (typeof window !== 'undefined') localStorage.setItem(COLOUR_STORAGE_KEY, id);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme, colourTheme, setColourTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
