import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const publicEnv = createEnv({
  client: {
    NEXT_PUBLIC_BASE_URL: z
      .url({ protocol: /^https?$/ })
      .default('http://localhost:3000/'),
  },
  runtimeEnv: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  },
});
