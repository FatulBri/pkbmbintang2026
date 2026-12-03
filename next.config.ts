import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1', '*.run.app'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
