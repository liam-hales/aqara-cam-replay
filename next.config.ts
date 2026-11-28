import type { NextConfig } from 'next';

/**
 * The Next.js config used to configure
 * the Next.js framework for the app
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: true,
  // Only build a standalone server for the Docker image, so `next start`
  // still works when running the app outside of Docker
  output: (process.env.NEXT_OUTPUT === 'standalone') ? 'standalone' : undefined,
  serverExternalPackages: [
    'lokijs',
    'cron',
  ],
  turbopack: {
    rules: {
      // Import HTML files as a string, used to serve
      // the API docs page from its route handler
      // eslint-disable-next-line @typescript-eslint/naming-convention -- The rule key is a file glob
      '*.html': {
        type: 'text',
      },
    },
  },
};

export default nextConfig;
