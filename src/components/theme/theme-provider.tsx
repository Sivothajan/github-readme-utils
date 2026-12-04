'use client';

import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { type ReactNode, useEffect } from 'react';

const themes = ['light', 'dark'];
const themeClasses = { light: 'light', dark: 'dark', system: 'dark' };

function NormalizeTheme() {
  const { theme, setTheme } = useTheme();
  useEffect(() => {
    if (theme && !themes.includes(theme)) setTheme('dark');
  }, [theme, setTheme]);
  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      themes={themes}
      value={themeClasses}
      disableTransitionOnChange
    >
      <NormalizeTheme />
      {children}
    </NextThemesProvider>
  );
}
