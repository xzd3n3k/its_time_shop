import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // fotky se před odesláním zmenšují v prohlížeči (Vercel pustí max. ~4,5 MB)
    serverActions: { bodySizeLimit: '5mb' },
  },
};

export default nextConfig;
