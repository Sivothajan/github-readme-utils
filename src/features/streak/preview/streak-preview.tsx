'use client';

import { ArrowDown, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';

import { EmbedSnippets } from '@/components/layout/embed-snippets';
import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import { PreviewCard } from '@/components/layout/preview-card';
import { Button, buttonVariants } from '@/components/ui/button';
import { publicEnv } from '@/config/public-env';
import {
  getStreakMode,
  readCardOptions,
  serializeCardOptions,
  type StreakOptions,
} from '@/features/streak/card/options';
import type { CardStats } from '@/features/streak/contribution-types';
import {
  defaultDailyStats,
  defaultOptions,
  defaultWeeklyStats,
} from '@/features/streak/preview/preview-options';
import { StreakPreviewOutput } from '@/features/streak/preview/streak-preview-output';
import { StreakSettings } from '@/features/streak/preview/streak-settings';

export default function StreakPreview() {
  const [options, setOptions] = useState<StreakOptions>(defaultOptions);
  const query = useMemo(() => serializeCardOptions(options), [options]);
  const params = useMemo(() => readCardOptions(query), [query]);
  const mode = getStreakMode(params);
  const stats: CardStats = useMemo(() => {
    if (mode === 'weekly') return defaultWeeklyStats;
    return { ...defaultDailyStats, excludedDays: options.exclude_days };
  }, [mode, options.exclude_days]);

  const baseUrl = publicEnv.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '');
  const queryString = query.toString();
  const imageUrl = `${baseUrl}/streak${queryString ? `?${queryString}` : ''}`;

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-5
        sm:px-6 lg:px-8"
    >
      <PageHeader
        active="/streak-preview"
        title="Streak card builder"
        description="Adjust the card and copy the result into your README."
        action={
          <div className="flex flex-wrap gap-2">
            <a
              href="#previewSection"
              className={buttonVariants({
                variant: 'secondary',
                className: 'lg:hidden',
              })}
            >
              Jump to preview <ArrowDown data-icon="inline-end" />
            </a>
            <Button
              type="button"
              variant="outline"
              disabled={options === defaultOptions}
              onClick={() => setOptions(defaultOptions)}
            >
              <RotateCcw data-icon="inline-start" /> Reset settings
            </Button>
          </div>
        }
      />
      <div
        className="grid min-w-0 flex-1 items-start gap-5
          lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:gap-6"
      >
        <StreakSettings options={options} setOptions={setOptions} />
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-5">
          <PreviewCard
            format={(options.type ?? 'svg').toUpperCase()}
            description="Uses sample contributions. The embed shows the username’s own data."
          >
            <StreakPreviewOutput stats={stats} params={params} />
          </PreviewCard>
          <EmbedSnippets
            markdown={`![Streaks](${imageUrl})`}
            html={`<img alt="Streaks" src="${imageUrl}" />`}
            url={imageUrl}
          />
        </div>
      </div>
      <PageFooter />
    </main>
  );
}
