/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
    BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:8000',
  },
  webpack(config: any) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  },
  images: {
    remotePatterns: [
      // Local dev
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/static/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/**',
      },

      // Admin / production
      {
        protocol: 'https',
        hostname: 'admin.glidego.in',
        pathname: '/media/**',
      },

      // Railway deployment
      {
        protocol: 'https',
        hostname: 'web-production-5a352.up.railway.app',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: 'web-production-5a352.up.railway.app',
        pathname: '/media/**',
      },
      {
        protocol: 'https',
        hostname: 'web-production-5a352.up.railway.app',
        pathname: '/static/**',
      },

      // S3 bucket
      {
        protocol: 'https',
        hostname: 'glidego-media.s3.ap-southeast-1.amazonaws.com',
        pathname: '/**',
      },

      // External image sources
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
