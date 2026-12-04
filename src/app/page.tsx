import { ArrowRight, Eye, Flame } from 'lucide-react';
import Link from 'next/link';

import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { generateCard } from '@/features/streak/card/render-svg';
import { defaultDailyStats } from '@/features/streak/preview/preview-options';
import { renderCounterBadge } from '@/features/visitor-counter/counter-badge';

export default async function Home() {
  const [streak, countBadge] = await Promise.all([
    generateCard(
      {
        ...defaultDailyStats,
        currentStreak: { start: '2025-07-04', end: '2025-07-15', length: 12 },
      },
      { theme: 'github-dark-dimmed' },
      false
    ),
    renderCounterBadge(1520),
  ]);

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-5
        sm:px-6 lg:px-8"
    >
      <PageHeader />
      <div
        className="grid flex-1 items-center gap-10 py-12 sm:py-16
          lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-20"
      >
        <div className="flex min-w-0 flex-col items-start gap-5">
          <h1
            className="text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.05]
              font-semibold tracking-[-0.045em]"
          >
            Stats cards, streaks, and visitor counters
          </h1>
          <p
            className="max-w-lg text-base leading-relaxed text-muted-foreground
              sm:text-lg"
          >
            Customize a card for your GitHub README, preview it live, and copy
            the embed you need.
          </p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <Link
              href="/stats-preview"
              className={buttonVariants({ size: 'lg' })}
            >
              Build a stats card <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/streak-preview"
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              Build a streak card
            </Link>
            <Link
              href="/count-preview"
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              Set up a counter
            </Link>
          </div>
        </div>

        <Card className="min-w-0 self-center">
          <CardHeader>
            <CardTitle
              role="heading"
              aria-level={2}
              className="flex items-center gap-2"
            >
              <Flame className="size-4 text-primary" aria-hidden="true" />{' '}
              Contribution streak
            </CardTitle>
            <CardAction>
              <Badge variant="secondary">SVG</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div
              className="grid min-w-0 place-items-center rounded-lg border
                preview-surface p-3 sm:p-6 [&>svg]:h-auto [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: streak.svg }}
            />
          </CardContent>
          <Separator />
          <CardContent
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <h2 className="flex items-center gap-2 font-medium">
              <Eye className="size-4 text-primary" aria-hidden="true" /> Visitor
              counter
            </h2>
            <div
              className="[&>svg]:h-auto [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: countBadge }}
            />
          </CardContent>
        </Card>
      </div>
      <PageFooter />
    </main>
  );
}
