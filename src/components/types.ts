import { themes } from '../constants';
import { TimelineClip } from '../types';

/**
 * Describes the app themes
 */
export type Theme = (typeof themes)[number];

/**
 * Describes the status used for
 * the `Loader` component
 */
export type LoaderStatus = 'loading' | 'success' | 'error';

/**
 * Describes the state of a file download
 *
 * - `preparing` is while waiting for the server to respond, for example while the event clips are joined
 * - `downloading` is while the file is downloading, where `progress` is the percentage downloaded
 * - `failed` is shown for a moment after the download fails
 */
export type DownloadState = {
  readonly status: 'preparing' | 'failed';
} | {
  readonly status: 'downloading';
  readonly progress: number;
};

/**
 * Describes the visible window
 * of the day timeline
 *
 * - `start` is the number of seconds into the day the window starts
 * - `span` is the number of seconds the window covers
 */
export interface TimelineView {
  readonly start: number;
  readonly span: number;
}

/**
 * Describes a position on the day timeline, snapped to the
 * closest clip on the camera lane if one is close enough
 */
export interface TimelineTarget {
  readonly x: number;
  readonly time: number;
  readonly cameraId?: string;
  readonly clip?: TimelineClip;
}
