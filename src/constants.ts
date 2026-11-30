import { Preferences, Settings } from './types';

/**
 * Defines the different
 * app themes
 */
export const themes = [
  'system',
  'light',
  'dark',
] as const;

/**
 * Defines the different playback speeds
 * that can be selected by the user
 */
export const speeds = [
  1,
  2,
  4,
  6,
] as const;

/**
 * Defines the database collection names
 */
export const collectionNames = [
  'cameras',
  'clips',
  'days',
  'settings',
] as const;

/**
 * Defines the maximum gap, in seconds, allowed between the end of one
 * clip and the start of the next for them to be grouped into one event.
 *
 * _Note — The cameras record in short chunks and re-trigger every few
 * seconds while there is still motion, leaving gaps of up to a minute
 * between clips, so a tolerance of 60 seconds groups the clips for a
 * single burst of activity into one event_
 */
export const eventGapTolerance = 60;

/**
 * The number of seconds in a day, used
 * as the length of the day timeline
 */
export const daySeconds = 86400;

/**
 * The minimum number of seconds the
 * timeline can be zoomed in to
 */
export const minTimelineSpan = 60;

/**
 * The name of the cookie used to remember the height, in pixels, the
 * timeline has been resized to, a cookie is used rather than local
 * storage so the height can be read when the page is rendered
 */
export const timelineHeightCookie = 'timeline-height';

/**
 * The name of the cookie used to remember the playback preferences,
 * a cookie is used rather than local storage so the preferences can
 * be read when the page is rendered
 */
export const preferencesCookie = 'preferences';

/**
 * The number of seconds the
 * app cookies are kept for
 */
export const cookieMaxAge = 31536000;

/**
 * The number of seconds to seek
 * when using the arrow keys
 */
export const seekSeconds = 5;

/**
 * The interval, in milliseconds, used to check for new
 * footage once the footage scan and thumbnail jobs are idle
 */
export const refreshInterval = 60000;

/**
 * The interval, in milliseconds, used to check for new footage
 * while the footage scan or thumbnail jobs are busy
 */
export const busyRefreshInterval = 5000;

/**
 * The maximum number of thumbnails to generate
 * each time the thumbnail cron job runs
 */
export const thumbnailBatchSize = 250;

/**
 * The width, in pixels, of the
 * generated clip thumbnails
 */
export const thumbnailWidth = 320;

/**
 * Defines the different intervals, in minutes,
 * the cron jobs can be set to run at
 */
export const intervals = [
  1,
  5,
  15,
  30,
  60,
] as const;

/**
 * The default app settings, used until the settings have been
 * changed and for any setting that has not been saved yet
 */
export const defaultSettings: Settings = {
  scanInterval: 1,
  thumbnailInterval: 1,
  isThumbnailsEnabled: true,
};

/**
 * The default playback preferences, used until the
 * preferences have been changed in the browser
 */
export const defaultPreferences: Preferences = {
  speed: 1,
  isMuted: false,
};
