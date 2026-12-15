import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // The persistent dev cache in .next left the pages reloading in a loop
    // after reseeding the database, until .next was deleted by hand.
    turbopackFileSystemCacheForDev: false,
    // A space image goes through a Server Action, whose default limit is 1 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
