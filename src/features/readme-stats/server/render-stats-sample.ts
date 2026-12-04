import 'server-only';

import { isStatsCardType } from '@/features/readme-stats/preview/stats-card-options';
import { renderers } from '@/features/readme-stats/server/stats-renderers';
import { resolveStatsTheme } from '@/features/readme-stats/server/stats-themes';

const languageData = {
  TypeScript: { name: 'TypeScript', color: '#3178c6', size: 620 },
  JavaScript: { name: 'JavaScript', color: '#f1e05a', size: 260 },
  CSS: { name: 'CSS', color: '#663399', size: 120 },
};

export function renderStatsSample(params: URLSearchParams): string | undefined {
  const card = params.get('card') ?? 'stats';
  if (!isStatsCardType(card)) return;

  const layout = params.get('layout') === 'compact' ? 'compact' : 'normal';
  const options = {
    ...resolveStatsTheme(params.get('theme')),
    layout,
    disable_animations: true,
  } as const;

  switch (card) {
    case 'stats':
      return renderers.stats(
        {
          name: 'Octocat',
          totalPRs: 68,
          totalPRsMerged: 52,
          mergedPRsPercentage: 76,
          totalReviews: 17,
          totalCommits: 214,
          totalIssues: 29,
          totalStars: 540,
          totalDiscussionsStarted: 4,
          totalDiscussionsAnswered: 9,
          contributedTo: 24,
          rank: { level: 'A', percentile: 18 },
        },
        options
      );
    case 'languages':
      return renderers.languages(languageData, options);
    case 'pin':
      return renderers.pin(
        {
          name: 'hello-world',
          nameWithOwner: 'octocat/hello-world',
          isPrivate: false,
          isArchived: false,
          isTemplate: false,
          stargazers: { totalCount: 124 },
          description: 'A small project with a big hello.',
          primaryLanguage: { ...languageData.TypeScript, id: 'typescript' },
          starCount: 124,
          forkCount: 27,
        },
        options
      );
    case 'gist':
      return renderers.gist(
        {
          name: 'example.md',
          nameWithOwner: 'octocat/example.md',
          description: 'A few notes about the project.',
          language: 'Markdown',
          starsCount: 14,
          forksCount: 3,
        },
        options
      );
    case 'wakatime':
      return renderers.wakatime(
        {
          range: 'last_7_days',
          is_coding_activity_visible: true,
          is_other_usage_visible: true,
          languages: [
            {
              name: 'TypeScript',
              percent: 80,
              hours: 4,
              minutes: 0,
              text: '4 hrs',
              digital: '4:00',
              total_seconds: 14400,
            },
            {
              name: 'CSS',
              percent: 20,
              hours: 1,
              minutes: 0,
              text: '1 hr',
              digital: '1:00',
              total_seconds: 3600,
            },
          ],
        },
        options
      );
  }
}
