import { Metadata, Viewport } from 'next';

/**
 * Describes the app viewport metadata that is
 * rendered within the page `<head/>` element
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    {
      media: '(prefers-color-scheme: light)',
      color: '#faf9f5',
    },
    {
      media: '(prefers-color-scheme: dark)',
      color: '#181715',
    },
  ],
};

/**
 * Describes the app metadata that is
 * rendered within the `<head/>` element
 */
export const metadata: Metadata = {
  title: 'Aqara Cam Replay',
  description: 'Replay Aqara camera event footage backed up to a NAS.',
  robots: {
    index: false,
    follow: false,
  },
};
