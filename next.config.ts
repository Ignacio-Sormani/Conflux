import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // The persistent dev cache in .next left the pages reloading in a loop
    // after reseeding the database, until .next was deleted by hand.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
