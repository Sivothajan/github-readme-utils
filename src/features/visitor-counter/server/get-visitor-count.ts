import 'server-only';

import { serverEnv } from '@/config/server-env';
import {
  getCounter,
  incrementCounter,
} from '@/features/visitor-counter/server/redis-counter';

export async function getVisitorCount({
  site,
  id,
  userAgent,
}: {
  site?: string[];
  id: string | null;
  userAgent: string | null;
}): Promise<string | null> {
  if (!serverEnv.KV_REST_API_URL || !serverEnv.KV_REST_API_TOKEN) return null;

  const isSiteCounter = Boolean(site?.length);
  const key = (isSiteCounter ? site?.join('/') : id) || 'views';
  const increment = isSiteCounter || userAgent?.toLowerCase().includes('camo');

  try {
    return increment ? await incrementCounter(key) : await getCounter(key);
  } catch (error) {
    console.error('Redis error:', error);
    return '0';
  }
}
