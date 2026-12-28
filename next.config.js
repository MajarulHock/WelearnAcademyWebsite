const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev indicator ("N" icon) and X-Powered-By header
  devIndicators: false,
  poweredByHeader: false,
  // Use worker threads instead of spawned child processes if Turbopack is invoked directly
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
        ],
      },
      {
        source: '/styles.css',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' },
        ],
      },
      {
        source: '/js/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' },
        ],
      },
    ];
  },
  // Explicitly map @/* -> ./src/* for Webpack (and keep Turbopack happy)
  turbopack: {},
  webpack(config) {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@': path.resolve(__dirname, 'src'),
    };
    return config;
  },
  async rewrites() {
    return [
      {
        source: '/',
        destination: '/index.html',
      },
      {
        source: '/course/:id',
        destination: '/course.html?id=:id',
      },
      {
        source: '/courses/:id',
        destination: '/course.html?id=:id',
      },
    ];
  },
};

module.exports = nextConfig;
