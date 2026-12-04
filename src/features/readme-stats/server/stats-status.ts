import 'server-only';

import { Buffer } from 'node:buffer';
import { timingSafeEqual } from 'node:crypto';

import { readmeStatsEnv } from '@/config/readme-stats-env';
import { serverEnv } from '@/config/server-env';
import { getTokenHealth } from '@/features/readme-stats/server/github-stats-data';

const noStore = { headers: { 'Cache-Control': 'no-store' } };

export async function getStatsUptime(request: Request) {
  let up = false;
  for (const token of serverEnv.GITHUB_TOKEN) {
    const health = await getTokenHealth(token);
    if (health.status === 'valid') {
      up = true;
      break;
    }
    if ('throttled' in health) break;
  }
  const options = up
    ? { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } }
    : noStore;
  const format = new URL(request.url).searchParams.get('type')?.toLowerCase();
  if (format === 'shields') {
    return Response.json(
      {
        schemaVersion: 1,
        label: 'Public Instance',
        message: up ? 'up' : 'down',
        color: up ? 'brightgreen' : 'red',
        isError: !up,
      },
      options
    );
  }
  return Response.json(format === 'json' ? { up } : up, options);
}

function canReadTokenStatus(request: Request) {
  const token = readmeStatsEnv.README_STATS_STATUS_TOKEN;
  if (!token) return false;
  const expected = Buffer.from(`Bearer ${token}`);
  const provided = Buffer.from(request.headers.get('authorization') ?? '');
  return (
    expected.length === provided.length && timingSafeEqual(expected, provided)
  );
}

export async function getStatsTokenDiagnostics(request: Request) {
  if (!canReadTokenStatus(request)) {
    return Response.json({ error: 'Not found' }, { ...noStore, status: 404 });
  }
  const entries = await Promise.all(
    serverEnv.GITHUB_TOKEN.map(
      async (token, index) =>
        [`PAT_${index + 1}`, await getTokenHealth(token)] as const
    )
  );
  const byStatus = (status: string) =>
    entries
      .filter(([, health]) => health.status === status)
      .map(([name]) => name);
  return Response.json(
    {
      validPATs: byStatus('valid'),
      expiredPATs: byStatus('expired'),
      exhaustedPATs: byStatus('exhausted'),
      suspendedPATs: byStatus('suspended'),
      errorPATs: byStatus('error'),
      details: Object.fromEntries(entries),
    },
    noStore
  );
}
