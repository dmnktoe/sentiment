import type { NextConfig } from 'next';

const cmsUrl = process.env.CMS_API_URL
  ? new URL(process.env.CMS_API_URL)
  : null;

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  transpilePackages: ['domelementtype', 'domhandler'],

  images: {
    remotePatterns: cmsUrl
      ? [
          {
            protocol: cmsUrl.protocol === 'http:' ? 'http' : 'https',
            hostname: cmsUrl.hostname,
            port: cmsUrl.port,
            pathname: '/wp-content/uploads/**',
          },
        ]
      : [],
  },

  async rewrites() {
    return [
      {
        source: '/api/events',
        destination: 'https://sentiment-exhibition.vercel.app/api/events/',
      },
      {
        source: '/api/events/',
        destination: 'https://sentiment-exhibition.vercel.app/api/events/',
      },
      {
        source: '/api/events/:path*',
        destination:
          'https://sentiment-exhibition.vercel.app/api/events/:path*',
      },
      {
        source: '/public/:path*',
        destination: 'https://sentiment-exhibition.vercel.app/public/:path*',
      },
      {
        source: '/exhibition',
        destination: 'https://sentiment-exhibition.vercel.app/',
      },
      {
        source: '/exhibition/',
        destination: 'https://sentiment-exhibition.vercel.app/',
      },
      {
        source: '/exhibition/:path*',
        destination: 'https://sentiment-exhibition.vercel.app/:path*',
      },
    ];
  },
};

export default nextConfig;
