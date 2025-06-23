import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    allowedDevOrigins: ['https://9000-firebase-studio-1750226517562.cluster-73qgvk7hjjadkrjeyexca5ivva.cloudworkstations.dev'],
  },
  watchOptions: {
    ignored: [
      '**/y/**',
      '**/.next/**',
      '**/node_modules/**',
    ],
  },
};

export default nextConfig;
