import 'server-only';

import { graphql, GraphqlResponseError } from '@octokit/graphql';

import { serverEnv } from '@/config/server-env';

type GitHubFailure = 'expired' | 'exhausted' | 'suspended' | 'throttled';

class GitHubHttpError extends Error {
  readonly response;

  constructor(
    readonly status: number,
    headers: Headers,
    message: string
  ) {
    super(message);
    this.response = { headers: Object.fromEntries(headers) };
  }
}

export class GitHubTokenPoolError extends Error {}

export function getGitHubTokenFailure(
  error: unknown
): GitHubFailure | undefined {
  if (!(error instanceof Error)) return;

  const request = error as Error & {
    status?: number;
    response?: { headers?: Record<string, string | number | undefined> };
  };
  const headers =
    error instanceof GraphqlResponseError
      ? error.headers
      : request.response?.headers;

  if (/account was suspended/i.test(error.message)) return 'suspended';
  if (request.status === 401 || /bad credentials/i.test(error.message))
    return 'expired';
  if (
    headers?.['retry-after'] ||
    /secondary rate limit|abuse detection/i.test(error.message)
  )
    return 'throttled';
  if (
    request.status === 429 ||
    String(headers?.['x-ratelimit-remaining']) === '0' ||
    /rate limit/i.test(error.message) ||
    (error instanceof GraphqlResponseError &&
      error.errors?.some(({ type }) => type === 'RATE_LIMITED'))
  ) {
    return 'exhausted';
  }
}

export async function withGitHubToken<T>(
  operation: (token: string) => Promise<T>,
  preferredToken?: string
): Promise<T> {
  const tokens = preferredToken
    ? [
        preferredToken,
        ...serverEnv.GITHUB_TOKEN.filter((token) => token !== preferredToken),
      ]
    : serverEnv.GITHUB_TOKEN;

  for (const token of tokens) {
    try {
      return await operation(token);
    } catch (error) {
      const failure = getGitHubTokenFailure(error);
      if (failure === 'throttled') {
        throw new GitHubTokenPoolError(
          'GitHub asked us to wait before trying again.'
        );
      }
      if (!failure) throw error;
    }
  }
  throw new GitHubTokenPoolError(
    'GitHub credentials are unavailable or rate limited.'
  );
}

function githubFetch(input: RequestInfo | URL, init?: RequestInit) {
  return fetch(input, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
}

export function queryGitHub<T>(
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

export async function fetchGitHubJson<T>(url: URL, token: string): Promise<T> {
  const response = await githubFetch(url, {
    headers: {
      authorization: `bearer ${token}`,
      accept: 'application/vnd.github+json',
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new GitHubHttpError(
      response.status,
      response.headers,
      typeof data?.message === 'string'
        ? data.message
        : 'GitHub request failed.'
    );
  }
  return data as T;
}
