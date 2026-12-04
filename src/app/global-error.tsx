'use client';

import '@/app/globals.css';

import { ErrorPanel } from '@/components/layout/error-panel';
import { ThemeProvider } from '@/components/theme/theme-provider';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <ErrorPanel error={error} reset={reset} global />
        </ThemeProvider>
      </body>
    </html>
  );
}
