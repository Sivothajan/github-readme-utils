import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    globalNotFound: true,
  },
  images: {
    localPatterns: [{ pathname: '/card*' }],
  },
};

export default nextConfig;
