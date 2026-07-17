'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type ColorScheme = 'prism-light' | 'prism-dark';

interface ThemeCtx {
  scheme: ColorScheme;
  toggle: () => void;
  isDark: boolean;
}

const Ctx = createContext<ThemeCtx>({ scheme: 'prism-light', toggle: () => {}, isDark: false });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [scheme, setScheme] = useState<ColorScheme>('prism-light');

  useEffect(() => {
    const saved = localStorage.getItem('prism-scheme') as ColorScheme | null;
    if (saved) setScheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', scheme);
    localStorage.setItem('prism-scheme', scheme);
  }, [scheme]);

  const toggle = () => setScheme(s => s === 'prism-light' ? 'prism-dark' : 'prism-light');

  return (
    <Ctx.Provider value={{ scheme, toggle, isDark: scheme === 'prism-dark' }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  return useContext(Ctx);
}

export function ThemeToggle({ style }: { style?: React.CSSProperties }) {
  const { isDark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{
        width: '36px', height: '36px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border-default)',
        background: 'var(--color-bg-elevated)',
        cursor: 'pointer',
        fontSize: '16px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--color-text-primary)',
        transition: 'background 0.15s, border-color 0.15s',
        flexShrink: 0,
        ...style,
      }}
    >
      {isDark ? '☀' : '☾'}
    </button>
  );
}
