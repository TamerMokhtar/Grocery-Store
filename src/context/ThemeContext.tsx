/**
 * STATE MANAGEMENT: Context API + useReducer.
 * Theme is low-frequency, app-wide, UI-only state – a perfect fit for Context.
 * (Rule of thumb used in this project: Context for rarely-changing config,
 *  Redux for shared data that changes a lot or needs devtools/time-travel,
 *  useState/useReducer for state that belongs to one component.)
 */
import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { StorageService } from '../services/StorageService';

type Mode = 'light' | 'dark';
type Action = { type: 'toggle' } | { type: 'set'; mode: Mode };

interface ThemeContextValue {
  mode: Mode;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const reducer = (state: Mode, action: Action): Mode => {
  switch (action.type) {
    case 'toggle':
      return state === 'light' ? 'dark' : 'light';
    case 'set':
      return action.mode;
  }
};

function initialMode(): Mode {
  const saved = StorageService.getInstance().get<Mode | null>('theme', null);
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, dispatch] = useReducer(reducer, undefined, initialMode);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    StorageService.getInstance().set('theme', mode);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(() => ({ mode, toggle: () => dispatch({ type: 'toggle' }) }), [mode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
