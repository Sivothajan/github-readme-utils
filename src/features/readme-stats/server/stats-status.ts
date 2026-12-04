import 'server-only';

import { Buffer } from 'node:buffer';
import { timingSafeEqual } from 'node:crypto';

import { readmeStatsEnv, readmeStatsTokens } from '@/config/readme-stats-env';
import { getTokenHealth } from '@/features/readme-stats/server/github-stats-data';

const noStore = { headers: { 'Cache-Control': 'no-store' } };

export async function getStatsUptime(request: Request) {
  let up = false;
  for (const token of Object.values(readmeStatsTokens)) {
    if ((await getTokenHealth(token)).status === 'valid') {
      up = true;
      break;
    }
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
    Object.entries(readmeStatsTokens).map(
      async ([name, token]) => [name, await getTokenHealth(token)] as const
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
