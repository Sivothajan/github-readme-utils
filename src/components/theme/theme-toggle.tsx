'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button type="button" variant="outline" size="icon-lg" />}
        onClick={() => setTheme(resolvedTheme === 'light' ? 'dark' : 'light')}
      >
        <Moon aria-hidden="true" className="dark:hidden" />
        <Sun aria-hidden="true" className="hidden dark:block" />
        <span className="sr-only dark:hidden">Switch to dark mode</span>
        <span className="sr-only hidden dark:inline">Switch to light mode</span>
      </TooltipTrigger>
      <TooltipContent>
        <span className="dark:hidden">Switch to dark mode</span>
        <span className="hidden dark:inline">Switch to light mode</span>
      </TooltipContent>
    </Tooltip>
  );
}
