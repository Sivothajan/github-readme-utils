import '@/app/globals.css';

import type { Metadata } from 'next';
import { Geist } from 'next/font/google';

import { PageNotFound } from '@/components/layout/page-not-found';
import { ThemeProvider } from '@/components/theme/theme-provider';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });

export const metadata: Metadata = {
  title: '404 - Page Not Found',
  description: 'The page you are looking for does not exist.',
};

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} font-sans antialiased`}>
        <ThemeProvider>
          <PageNotFound />
        </ThemeProvider>
      </body>
    </html>
  );
}
