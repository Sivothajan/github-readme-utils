import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  images: {
    localPatterns: [{ pathname: '/card*' }],
  },
};

export default nextConfig;
