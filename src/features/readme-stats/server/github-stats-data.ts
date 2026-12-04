import 'server-only';

import { graphql } from '@octokit/graphql';
import type {
  GistData,
  RepositoryData,
  StatsData,
  TopLangData,
} from 'github-readme-stats/src/fetchers/types';

import { readmeStatsEnv, readmeStatsTokens } from '@/config/readme-stats-env';
import { calculateRank } from '@/features/readme-stats/server/stats-renderers';

type Count = { totalCount: number };
type GitHubRate = { remaining: number; resetAt: string };

class GitHubUnavailable extends Error {
  constructor(
    readonly status: number,
    readonly retryable: boolean
  ) {
    super('GitHub is temporarily unavailable.');
  }
}

async function githubFetch(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (
    [401, 429].includes(response.status) ||
    (response.status === 403 &&
      (response.headers.get('x-ratelimit-remaining') === '0' ||
        response.headers.has('retry-after')))
  ) {
    throw new GitHubUnavailable(response.status, true);
  }
  return response;
}

function queryGitHub<T>(
  token: string,
  query: string,
  variables?: Record<string, unknown>
) {
  return graphql<T>(query, {
    ...variables,
    headers: { authorization: `bearer ${token}` },
    request: { fetch: githubFetch },
  });
}

async function tryGitHubTokens<T>(operation: (token: string) => Promise<T>) {
  for (const token of Object.values(readmeStatsTokens)) {
    try {
      return await operation(token);
    } catch (error) {
      if (error instanceof GitHubUnavailable && error.retryable) continue;
      if (
        error instanceof Error &&
        /rate limit|bad credentials/i.test(error.message)
      )
        continue;
      throw error;
    }
  }
  throw new Error('GitHub is temporarily unavailable.');
}

const repositories = `
  repositories(first: 100, after: $after, privacy: PUBLIC,
    ownerAffiliations: OWNER, orderBy: {direction: DESC, field: STARGAZERS}) {
    totalCount
    nodes { name stargazers { totalCount } }
    pageInfo { endCursor hasNextPage }
  }
`;

type Stars = Count & {
  nodes: { name: string; stargazers: Count }[];
  pageInfo: { endCursor: string | null; hasNextPage: boolean };
};

type StatsUser = {
  name: string | null;
  login: string;
  commits: { totalCommitContributions: number };
  reviews: { totalPullRequestReviewContributions: number };
  repositoriesContributedTo: Count;
  pullRequests: Count;
  merged: Count | undefined;
  openIssues: Count;
  closedIssues: Count;
  followers: Count;
  discussions: Count | undefined;
  answers: Count | undefined;
  repositories: Stars;
};

export function fetchProfileStats(
  login: string,
  options: {
    allCommits: boolean;
    year?: number;
    show: string[];
    exclude: Set<string>;
  }
) {
  return tryGitHubTokens(async (token): Promise<StatsData> => {
    const { user } = await queryGitHub<{ user: StatsUser | null }>(
      token,
      `
      query ProfileStats($login: String!, $after: String, $from: DateTime,
        $through: DateTime, $merged: Boolean!, $discussions: Boolean!, $answers: Boolean!) {
        user(login: $login) {
          name login
          commits: contributionsCollection(from: $from, to: $through) { totalCommitContributions }
          reviews: contributionsCollection { totalPullRequestReviewContributions }
          repositoriesContributedTo(first: 1, privacy: PUBLIC,
            contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) { totalCount }
          pullRequests(first: 1) { totalCount }
          merged: pullRequests(states: MERGED) @include(if: $merged) { totalCount }
          openIssues: issues(states: OPEN) { totalCount }
          closedIssues: issues(states: CLOSED) { totalCount }
          followers { totalCount }
          discussions: repositoryDiscussions @include(if: $discussions) { totalCount }
          answers: repositoryDiscussionComments(onlyAnswers: true) @include(if: $answers) { totalCount }
          ${repositories}
        }
      }`,
      {
        login,
        from: options.year ? `${options.year}-01-01T00:00:00Z` : null,
        through: options.year ? `${options.year}-12-31T23:59:59Z` : null,
        merged: options.show.some(
          (item) => item === 'prs_merged' || item === 'prs_merged_percentage'
        ),
        discussions: options.show.includes('discussions_started'),
        answers: options.show.includes('discussions_answered'),
      }
    );
    if (!user) throw new Error('GitHub user could not be found.');

    let totalCommits = user.commits.totalCommitContributions;
    if (options.allCommits) {
      const url = new URL('https://api.github.com/search/commits');
      url.searchParams.set('q', `author:${login} is:public`);
      const response = await githubFetch(url, {
        headers: {
          authorization: `bearer ${token}`,
          accept: 'application/vnd.github+json',
        },
      });
      if (!response.ok)
        throw new Error('GitHub commit totals could not be loaded.');
      totalCommits = ((await response.json()) as { total_count: number })
        .total_count;
    }

    let page = user.repositories;
    let totalStars = 0;
    for (let index = 0; index < 10; index++) {
      for (const repository of page.nodes) {
        if (!options.exclude.has(repository.name))
          totalStars += repository.stargazers.totalCount;
      }
      if (
        !readmeStatsEnv.FETCH_MULTI_PAGE_STARS ||
        !page.pageInfo.hasNextPage ||
        !page.pageInfo.endCursor ||
        page.nodes.some(({ stargazers }) => stargazers.totalCount === 0) ||
        index === 9
      )
        break;
      const result = await queryGitHub<{ user: { repositories: Stars } }>(
        token,
        `
        query MoreStars($login: String!, $after: String) {
          user(login: $login) { ${repositories} }
        }`,
        { login, after: page.pageInfo.endCursor }
      );
      page = result.user.repositories;
    }

    const totalPRs = user.pullRequests.totalCount;
    const totalPRsMerged = user.merged?.totalCount ?? 0;
    const totalReviews = user.reviews.totalPullRequestReviewContributions;
    const totalIssues =
      user.openIssues.totalCount + user.closedIssues.totalCount;
    return {
      name: user.name || user.login,
      totalPRs,
      totalPRsMerged,
      mergedPRsPercentage: totalPRs ? (totalPRsMerged * 100) / totalPRs : 0,
      totalReviews,
      totalCommits,
      totalIssues,
      totalStars,
      totalDiscussionsStarted: user.discussions?.totalCount ?? 0,
      totalDiscussionsAnswered: user.answers?.totalCount ?? 0,
      contributedTo: user.repositoriesContributedTo.totalCount,
      rank: calculateRank({
        all_commits: options.allCommits,
        commits: totalCommits,
        prs: totalPRs,
        issues: totalIssues,
        reviews: totalReviews,
        repos: user.repositories.totalCount,
        stars: totalStars,
        followers: user.followers.totalCount,
      }),
    };
  });
}

export function fetchTopLanguages(
  login: string,
  {
    exclude,
    sizeWeight,
    countWeight,
  }: { exclude: Set<string>; sizeWeight: number; countWeight: number }
) {
  return tryGitHubTokens(async (token): Promise<TopLangData> => {
    const { user } = await queryGitHub<{
      user: {
        repositories: {
          nodes: {
            name: string;
            languages: {
              edges: { size: number; node: { name: string; color: string } }[];
            };
          }[];
        };
      } | null;
    }>(
      token,
      `
      query TopLanguages($login: String!) {
        user(login: $login) {
          repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
            nodes { name languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges { size node { name color } }
            } }
          }
        }
      }`,
      { login }
    );
    if (!user) throw new Error('GitHub user could not be found.');
    const totals = new Map<
      string,
      { name: string; color: string; size: number; count: number }
    >();
    for (const repository of user.repositories.nodes) {
      if (exclude.has(repository.name)) continue;
      for (const { size, node } of repository.languages.edges) {
        const total = totals.get(node.name) ?? { ...node, size: 0, count: 0 };
        total.size += size;
        total.count++;
        totals.set(node.name, total);
      }
    }
    return Object.fromEntries(
      [...totals.values()]
        .map(({ name, color, size, count }) => ({
          name,
          color,
          size: size ** sizeWeight * count ** countWeight,
        }))
        .sort((left, right) => right.size - left.size)
        .map((language) => [language.name, language])
    );
  });
}

export function fetchRepository(owner: string, name: string) {
  return tryGitHubTokens(async (token): Promise<RepositoryData> => {
    const { repository } = await queryGitHub<{
      repository: Omit<RepositoryData, 'starCount'> | null;
    }>(
      token,
      `
      query PinnedRepository($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          name nameWithOwner isPrivate isArchived isTemplate description forkCount
          stargazers { totalCount }
          primaryLanguage { id name color }
        }
      }`,
      { owner, name }
    );
    if (!repository || repository.isPrivate)
      throw new Error('Public repository could not be found.');
    return { ...repository, starCount: repository.stargazers.totalCount };
  });
}

export function fetchGist(id: string) {
  return tryGitHubTokens(async (token): Promise<GistData> => {
    const { viewer } = await queryGitHub<{
      viewer: {
        gist: {
          isPublic: boolean;
          description: string | null;
          owner: { login: string };
          stargazerCount: number;
          forks: Count;
          files: {
            name: string;
            size: number;
            language: { name: string } | null;
          }[];
        } | null;
      };
    }>(
      token,
      `
      query PinnedGist($id: String!) {
        viewer { gist(name: $id) {
          isPublic description owner { login } stargazerCount forks { totalCount }
          files { name size language { name } }
        } }
      }`,
      { id }
    );
    const gist = viewer.gist;
    if (!gist?.isPublic || !gist.files[0])
      throw new Error('Public gist could not be found.');
    const totals = new Map<string, number>();
    for (const { language, size } of gist.files) {
      if (language)
        totals.set(language.name, (totals.get(language.name) ?? 0) + size);
    }
    return {
      name: gist.files[0].name,
      nameWithOwner: `${gist.owner.login}/${gist.files[0].name}`,
      description: gist.description,
      language:
        [...totals].sort((left, right) => right[1] - left[1])[0]?.[0] ?? null,
      starsCount: gist.stargazerCount,
      forksCount: gist.forks.totalCount,
    };
  });
}

export async function getTokenHealth(token: string) {
  try {
    const { rateLimit } = await queryGitHub<{ rateLimit: GitHubRate }>(
      token,
      'query StatsTokenHealth { rateLimit { remaining resetAt } }'
    );
    return rateLimit.remaining > 0
      ? ({ status: 'valid', remaining: rateLimit.remaining } as const)
      : ({
          status: 'exhausted',
          remaining: 0,
          resetIn: `${Math.max(0, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 60_000))} minutes`,
        } as const);
  } catch (error) {
    if (error instanceof GitHubUnavailable) {
      return {
        status: error.status === 401 ? 'expired' : 'exhausted',
      } as const;
    }
    if (error instanceof Error && /account was suspended/i.test(error.message))
      return { status: 'suspended' } as const;
    return { status: 'error' } as const;
  }
}
