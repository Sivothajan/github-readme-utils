import 'server-only';

import { graphql, GraphqlResponseError } from '@octokit/graphql';

import { serverEnv } from '@/config/server-env';
import { formatGitHubDate } from '@/features/streak/contribution-stats';
import type { GitHubUser } from '@/features/streak/server/github-types';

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

const client = graphql.defaults({
  headers: {
    authorization: `bearer ${serverEnv.GITHUB_TOKEN}`,
    'user-agent': 'GitHub-Readme-Streak-Stats',
  },
});

async function fetchYear(user: string, year: number) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await client<{ user: GitHubUser | null }>(
        CONTRIBUTIONS_QUERY,
        {
          user,
          from: `${year}-01-01T00:00:00Z`,
          to: `${year}-12-31T23:59:59Z`,
        }
      );
      if (result.user) return result.user;
      throw new Error('Could not find a user with that name.');
    } catch (error) {
      if (
        error instanceof GraphqlResponseError &&
        error.errors?.some((issue) => issue.type === 'NOT_FOUND')
      ) {
        throw new Error('Could not find a user with that name.');
      }

      if (error instanceof Error) {
        if (error.message === 'Could not find a user with that name.')
          throw error;
        if (/rate limit/i.test(error.message)) {
          throw new Error(
            'We are being rate-limited! Check https://git.io/streak-ratelimit for details.'
          );
        }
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

  const past = await Promise.all(years.map((year) => fetchYear(user, year)));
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
