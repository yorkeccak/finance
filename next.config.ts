import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Pin the workspace root so a lockfile in a parent directory is never picked up.
  turbopack: {
    root: __dirname,
  },
  experimental: {
    // Builds restored from a previous .next/cache have shipped stale compiled CSS,
    // so build-time filesystem caching stays off. Dev caching is unaffected.
    turbopackFileSystemCacheForBuild: false,
  },
  images: {
    // Local images with a query string must be allowed explicitly; the
    // workflow card artwork is cache-busted with ?v=2.
    localPatterns: [
      { pathname: '/**', search: '' },
      { pathname: '/assets/workflows/**', search: '?v=2' },
    ],
    // Don't optimize external favicon URLs
    unoptimized: process.env.NODE_ENV === 'development',
  },
  // Suppress favicon fetch errors in development
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: 'https://finance.valyu.ai',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
