import type { NextRequest } from 'next/server';

import { renderCounterBadge } from '@/features/visitor-counter/counter-badge';
import { getVisitorCount } from '@/features/visitor-counter/server/get-visitor-count';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ site?: string[] }> }
) {
  const { site } = await params;
  const count = await getVisitorCount({
    site,
    id: request.nextUrl.searchParams.get('id'),
    userAgent: request.headers.get('user-agent'),
  });
  const headers = new Headers({ 'Content-Type': 'image/svg+xml' });
  if (count !== null) {
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');
  }

  return new Response(await renderCounterBadge(count ?? 'Error'), { headers });
}
