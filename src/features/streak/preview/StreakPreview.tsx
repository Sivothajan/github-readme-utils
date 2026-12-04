'use client';

import { useEffect, useMemo, useState } from 'react';

import { PageFooter } from '@/components/layout/PageFooter';
import { PageHeader } from '@/components/layout/PageHeader';
import { CopyButton } from '@/components/ui/shadcn-io/copy-button';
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
import { StreakPreviewOutput } from '@/features/streak/preview/StreakPreviewOutput';
import { StreakSettings } from '@/features/streak/preview/StreakSettings';

export default function StreakPreview() {
  const [options, setOptions] = useState<StreakOptions>(defaultOptions);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    }
  }, []);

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
  const markdownTxt = `![Streaks](${imageUrl})`;
  const htmlTxt = `<img alt="Streaks" src="${imageUrl}" />`;

  return (
    <div className="min-h-screen w-full font-sans text-slate-800 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* --- Header --- */}
        <PageHeader
          title="Streak Config"
          description="Customize your contribution streak card."
        />

        <StreakSettings options={options} setOptions={setOptions} />

        {/* --- Preview Section --- */}
        <div id="previewSection" className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            Preview
          </h2>

          {/* Preview Image Container */}
          <div
            id="previewImageSection"
            className="
              bg-slate-50/50 dark:bg-slate-900/50
              border border-slate-200 dark:border-slate-800
              p-4 sm:p-8 rounded-2xl
              flex items-center justify-center
              min-h-50
              shadow-inner transition-colors duration-300
              /* Force SVG/Image to scale nicely */
              [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-w-150
              [&>img]:w-full [&>img]:h-auto [&>img]:max-w-150
              [&>img]:shadow-lg [&>img]:rounded-md
              [&>img]:object-contain
            "
          >
            <StreakPreviewOutput stats={stats} params={params} />
          </div>

          {/* Code Snippets */}
          <div
            id="codeSection"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* 1. Markdown Section */}
            <div className="bg-slate-900 dark:bg-black text-slate-50 rounded-xl shadow-lg overflow-hidden flex flex-col border border-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 dark:bg-slate-900 border-b border-slate-700 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-300">
                  Markdown
                </h2>
                <div className="flex items-center">
                  <CopyButton
                    content={markdownTxt}
                    size="md"
                    variant={isDarkMode ? 'default' : 'ghost'}
                  />
                </div>
              </div>
              <div className="p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                <pre>
                  <code className="font-mono text-sm text-blue-300 whitespace-pre">
                    {markdownTxt}
                  </code>
                </pre>
              </div>
            </div>

            {/* 2. HTML Section */}
            <div className="bg-slate-900 dark:bg-black text-slate-50 rounded-xl shadow-lg overflow-hidden flex flex-col border border-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 dark:bg-slate-900 border-b border-slate-700 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-300">HTML</h2>
                <div className="flex items-center">
                  <CopyButton
                    content={htmlTxt}
                    size="md"
                    variant={isDarkMode ? 'default' : 'ghost'}
                  />
                </div>
              </div>
              <div className="p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                <pre>
                  <code className="font-mono text-sm text-emerald-300 whitespace-pre">
                    {htmlTxt}
                  </code>
                </pre>
              </div>
            </div>

            {/* 3. URL Section */}
            <div className="bg-slate-900 dark:bg-black text-slate-50 rounded-xl shadow-lg overflow-hidden flex flex-col border border-slate-800 dark:border-slate-800 lg:col-span-2 lg:mx-auto lg:w-[calc(50%-0.75rem)] w-full">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 dark:bg-slate-900 border-b border-slate-700 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-300">URL</h2>
                <div className="flex items-center">
                  <CopyButton
                    content={imageUrl}
                    size="md"
                    variant={isDarkMode ? 'default' : 'ghost'}
                  />
                </div>
              </div>
              <div className="p-4 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                <pre>
                  <code className="font-mono text-sm text-yellow-300 whitespace-pre">
                    {imageUrl}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- Footer --- */}
      <div className="max-w-7xl mx-auto px-4 w-full">
        <PageFooter />
      </div>
    </div>
  );
}
