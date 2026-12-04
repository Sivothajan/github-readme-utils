import 'server-only';

import { z } from 'zod';

import { readmeStatsEnv } from '@/config/readme-stats-env';

const usage = z.object({
  name: z.string(),
  digital: z.string().default(''),
  hours: z.number().nonnegative(),
  minutes: z.number().nonnegative(),
  percent: z.number().nonnegative(),
  text: z.string(),
  total_seconds: z.number().nonnegative().default(0),
});

const statsResponse = z.object({
  data: z.object({
    languages: z.array(usage),
    range: z.string().optional(),
    is_coding_activity_visible: z.boolean().optional(),
    is_other_usage_visible: z.boolean().optional(),
  }),
});

export async function fetchWakaTime(username: string, domain: string | null) {
  const host = domain?.replace(/\/$/, '').toLowerCase() || 'wakatime.com';
  if (host !== 'wakatime.com' && host !== readmeStatsEnv.WAKATIME_API_HOST) {
    throw new Error('This WakaTime host is not configured for the instance.');
  }

  const url = new URL(
    `/api/v1/users/${encodeURIComponent(username)}/stats`,
    `https://${host}`
  );
  url.searchParams.set('is_including_today', 'true');
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('WakaTime statistics could not be loaded.');

  return statsResponse.parse(await response.json()).data;
}
