import { CodeXml } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import GitHub from '@/components/icons/github-icon';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { buttonVariants } from '@/components/ui/button';

const tools = [
  { href: '/stats-preview', label: 'Stats cards' },
  { href: '/streak-preview', label: 'Streak cards' },
  { href: '/count-preview', label: 'Visitor counters' },
] as const;

export function PageHeader({
  title,
  description,
  active,
  action,
}: {
  title?: string;
  description?: string;
  active?: (typeof tools)[number]['href'];
  action?: ReactNode;
}) {
  return (
    <>
      <header
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3
          gap-y-3 border-b pb-4 sm:grid-cols-[auto_1fr_auto] sm:gap-x-6"
      >
        <Link
          href="/"
          className="col-start-1 row-start-1 flex w-fit items-center gap-2.5
            rounded-md text-sm font-semibold tracking-tight
            focus-visible:outline-2 focus-visible:outline-offset-4
            focus-visible:outline-ring"
        >
          <span
            className="grid size-9 shrink-0 place-items-center rounded-lg
              bg-primary text-primary-foreground"
          >
            <CodeXml className="size-5" aria-hidden="true" />
          </span>
          <span>README Utils</span>
        </Link>
        <nav
          aria-label="README tools"
          className="col-span-2 row-start-2 flex flex-wrap items-center gap-1
            sm:col-span-1 sm:col-start-2 sm:row-start-1"
        >
          {tools.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={active === href ? 'page' : undefined}
              className={buttonVariants({
                variant: active === href ? 'secondary' : 'ghost',
              })}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div
          className="col-start-2 row-start-1 flex items-center gap-2
            sm:col-start-3"
        >
          <a
            href="https://github.com/sivothajan/github-readme-utils"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View on GitHub"
            className={buttonVariants({ variant: 'outline', size: 'icon-lg' })}
          >
            <GitHub aria-hidden="true" />
          </a>
          <ThemeToggle />
        </div>
      </header>
      {title && (
        <div
          className="flex flex-wrap items-end justify-between gap-4 py-6
            sm:py-8"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-muted-foreground sm:text-base">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
    </>
  );
}
