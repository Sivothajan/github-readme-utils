import 'server-only';

import { serverEnv } from '@/config/server-env';
import {
  type CardRequestParams,
  getStreakMode,
  readCardOptions,
} from '@/features/streak/card/options';
import { prepareCardOutput } from '@/features/streak/card/output';
import { generateErrorCard } from '@/features/streak/card/render-svg';
import {
  getGitHubContributionStats,
  getGitHubWeeklyContributionStats,
  normalizeGitHubDays,
} from '@/features/streak/contribution-stats';
import type { CardStats } from '@/features/streak/contribution-types';
import { isBlacklisted } from '@/features/streak/server/access-control/blacklist';
import { isWhitelisted } from '@/features/streak/server/access-control/whitelist';
import { getGitHubContributionDates } from '@/features/streak/server/github';
import { renderPng } from '@/features/streak/server/render-png';

type StreakCard = {
  contentType: string;
  body: string | Uint8Array;
  status: number;
};

export async function getStreakCard(
  query: URLSearchParams
): Promise<StreakCard> {
  const params = readCardOptions(query);

  try {
    if (!params.user) {
      return renderOutput('Missing required parameter: user', {}, 400);
    }

    const user = params.user.replace(/[^a-zA-Z0-9-]/g, '');
    if (
      serverEnv.DISABLE_BLACKLIST &&
      !(
        isWhitelisted(user, 'github_users') ||
        isWhitelisted(user, 'github_organizations')
      )
    ) {
      return renderOutput('Access denied: User not whitelisted', {}, 403);
    }
    if (
      !serverEnv.DISABLE_BLACKLIST &&
      (isBlacklisted(user, 'github_users') ||
        isBlacklisted(user, 'github_organizations'))
    ) {
      return renderOutput('Access denied: User blacklisted', {}, 403);
    }

    const startingYear = params.starting_year
      ? parseInt(params.starting_year, 10)
      : 2005;
    const contributions = await getGitHubContributionDates(user, startingYear);
    const stats =
      getStreakMode(params) === 'weekly'
        ? getGitHubWeeklyContributionStats(contributions)
        : getGitHubContributionStats(
            contributions,
            normalizeGitHubDays((params.exclude_days ?? '').split(','))
          );

    return renderOutput(stats, params);
  } catch (error: unknown) {
    const normalized =
      typeof error === 'object' && error !== null
        ? (error as { code?: unknown; message?: unknown })
        : {};
    const status = typeof normalized.code === 'number' ? normalized.code : 500;
    const message =
      typeof normalized.message === 'string'
        ? normalized.message
        : String(error);
    return renderOutput(message, params, status);
  }
}

async function renderOutput(
  output: string | CardStats,
  params: CardRequestParams,
  status = 200
): Promise<StreakCard> {
  const card = await prepareCardOutput(output, params);
  if (card.type === 'json') {
    return { contentType: 'application/json', body: card.body, status };
  }
  if (card.type === 'svg') {
    return { contentType: 'image/svg+xml', body: card.svg, status };
  }
  try {
    return {
      contentType: 'image/png',
      body: await renderPng(card.svg),
      status,
    };
  } catch {
    const fallback = await generateErrorCard(
      'Failed to convert SVG to PNG',
      params
    );
    return { contentType: 'image/svg+xml', body: fallback.svg, status: 500 };
  }
}
