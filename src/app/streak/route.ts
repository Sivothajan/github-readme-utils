import type { NextRequest } from 'next/server';

import { getStreakCard } from '@/features/streak/server/get-streak-card';

export async function GET(request: NextRequest) {
  const card = await getStreakCard(request.nextUrl.searchParams);
  const body =
    typeof card.body === 'string' ? card.body : new Uint8Array(card.body);

  return new Response(body, {
    status: card.status,
    headers: {
      'Content-Type': card.contentType,
      'Cache-Control': 'public, max-age=600',
    },
  });
}
