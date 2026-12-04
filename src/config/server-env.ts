import 'server-only';

import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const serverEnv = createEnv({
  server: {
    GITHUB_TOKEN: z
      .string()
      .trim()
      .min(1)
      .refine((token) => token !== 'undefined' && token !== 'null'),
    KV_REST_API_URL: z.url({ protocol: /^https?$/ }).optional(),
    KV_REST_API_TOKEN: z.string().trim().min(1).optional(),
    DISABLE_BLACKLIST: z
      .string()
      .optional()
      .transform((value) => value?.toLowerCase() === 'true'),
  },
  runtimeEnv: {
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    KV_REST_API_URL: process.env.KV_REST_API_URL,
    KV_REST_API_TOKEN: process.env.KV_REST_API_TOKEN,
    DISABLE_BLACKLIST: process.env.DISABLE_BLACKLIST,
  },
  emptyStringAsUndefined: true,
});
