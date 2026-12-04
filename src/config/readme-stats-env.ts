import 'server-only';

import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

import { serverEnv } from '@/config/server-env';

const commaSeparated = z.string().transform((value) =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
);

export const readmeStatsEnv = createEnv({
  server: {
    WHITELIST: commaSeparated.optional(),
    GIST_WHITELIST: commaSeparated.optional(),
    EXCLUDE_REPO: commaSeparated.optional(),
    CACHE_SECONDS: z.coerce.number().int().nonnegative().optional(),
    FETCH_MULTI_PAGE_STARS: z.stringbool().default(false),
    WAKATIME_API_HOST: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/)
      .optional(),
    README_STATS_STATUS_TOKEN: z.string().trim().min(1).optional(),
  },
  runtimeEnv: {
    WHITELIST: process.env.WHITELIST,
    GIST_WHITELIST: process.env.GIST_WHITELIST,
    EXCLUDE_REPO: process.env.EXCLUDE_REPO,
    CACHE_SECONDS: process.env.CACHE_SECONDS,
    FETCH_MULTI_PAGE_STARS: process.env.FETCH_MULTI_PAGE_STARS,
    WAKATIME_API_HOST: process.env.WAKATIME_API_HOST,
    README_STATS_STATUS_TOKEN: process.env.README_STATS_STATUS_TOKEN,
  },
  emptyStringAsUndefined: true,
});

const numberedTokens = z
  .record(z.string(), z.string().trim())
  .parse(
    Object.fromEntries(
      Object.entries(process.env).filter(
        ([key, token]) => /^PAT_[1-9]\d*$/.test(key) && token?.trim()
      )
    )
  );

export const readmeStatsTokens = Object.fromEntries(
  Object.entries({ PAT_1: serverEnv.GITHUB_TOKEN, ...numberedTokens }).sort(
    ([left], [right]) => Number(left.slice(4)) - Number(right.slice(4))
  )
);
