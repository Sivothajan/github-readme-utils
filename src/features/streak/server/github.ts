import 'server-only';

import { GraphqlResponseError } from '@octokit/graphql';

import { formatGitHubDate } from '@/features/streak/contribution-stats';
import type { GitHubUser } from '@/features/streak/server/github-types';
import {
  GitHubTokenPoolError,
  queryGitHub,
  withGitHubToken,
} from '@/lib/github-client';

const CONTRIBUTIONS_QUERY = `
  query ContributionCalendar($user: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $user) {
      createdAt
      contributionsCollection(from: $from, to: $to) {
        contributionYears
        contributionCalendar {
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

async function fetchYear(user: string, year: number, preferredToken?: string) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await withGitHubToken(async (token) => {
        const result = await queryGitHub<{ user: GitHubUser | null }>(
          token,
          CONTRIBUTIONS_QUERY,
          {
            user,
            from: `${year}-01-01T00:00:00Z`,
            to: `${year}-12-31T23:59:59Z`,
          }
        );
        if (!result.user)
          throw new Error('Could not find a user with that name.');
        return { ...result.user, token };
      }, preferredToken);
    } catch (error) {
      if (
        error instanceof GraphqlResponseError &&
        error.errors?.some((issue) => issue.type === 'NOT_FOUND')
      ) {
        throw new Error('Could not find a user with that name.');
      }

      if (
        error instanceof GitHubTokenPoolError ||
        (error instanceof Error &&
          error.message === 'Could not find a user with that name.')
      ) {
        throw error;
      }
    }
  }

  return undefined;
}

export async function getGitHubContributionDates(
  user: string,
  startingYear: number
): Promise<Record<string, number>> {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const current = await fetchYear(user, currentYear);
  if (!current?.createdAt) {
    throw new Error(
      'Failed to retrieve contributions. This is likely a GitHub API issue.'
    );
  }

  const years = [];
  for (let year = Math.max(startingYear, 2005); year < currentYear; year += 1) {
    years.push(year);
  }
  const earliest = current.contributionsCollection.contributionYears.at(-1);
  if (earliest !== undefined && earliest < 2005) years.unshift(earliest);

  const past = await Promise.all(
    years.map((year) => fetchYear(user, year, current.token))
  );
  const today = formatGitHubDate(now);
  const tomorrow = formatGitHubDate(new Date(now.getTime() + 86_400_000));
  const contributions: Record<string, number> = {};

  for (const result of [...past, current]) {
    for (const week of result?.contributionsCollection.contributionCalendar
      .weeks ?? []) {
      for (const { date, contributionCount } of week.contributionDays) {
        if (date <= today || (date === tomorrow && contributionCount > 0)) {
          contributions[date] = contributionCount;
        }
      }
    }
  }
  return contributions;
}
