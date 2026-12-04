import { renderStatsSample } from '@/features/readme-stats/server/render-stats-sample';

export function GET(request: Request) {
  const svg = renderStatsSample(new URL(request.url).searchParams);
  if (!svg) return new Response(null, { status: 404 });

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=3600',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
