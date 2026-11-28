import { Ref } from 'react';
import { intervals, speeds } from './constants';

/**
 * The props that all component
 * props should `extends`
 *
 * - Generic type `T` for the `ref`
 */
export interface BaseProps<T extends HTMLElement = HTMLElement> {
  readonly ref?: Ref<T>;
  readonly className?: string;
}

/**
 * Describes the playback speeds
 */
export type Speed = (typeof speeds)[number];

/**
 * Describes the intervals, in minutes,
 * the cron jobs can be set to run at
 */
export type Interval = (typeof intervals)[number];

/**
 * Describes a single camera, the `id` is the name of the camera
 * directory on the NAS, for example `lumi3.a2bec7bc9f18b672`
 */
export interface Camera {
  readonly id: string;
  readonly name?: string;
}

/**
 * Describes a single video file recorded by a camera.
 *
 * - `time` is the file name without the extension, for example `235712`
 * - `start` is the number of seconds into the day the footage starts
 * - `duration` is the length of the footage in seconds
 */
export interface Clip {
  readonly time: string;
  readonly start: number;
  readonly duration: number;
  readonly hasThumbnail: boolean;
}

/**
 * Describes a single event which consists of one or more clips, events
 * are split across multiple files when the recording is long enough
 *
 * - `start` is the number of seconds into the day the event starts
 * - `end` is the number of seconds into the day the event ends
 */
export interface FootageEvent {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly clips: Clip[];
}

/**
 * Describes the events recorded
 * by a camera on a single day
 */
export interface CameraDay {
  readonly cameraId: string;
  readonly events: FootageEvent[];
}

/**
 * Describes the events recorded by
 * every camera on a single day
 *
 * - `day` is the day directory name, for example `20260830`
 */
export interface DayData {
  readonly day: string;
  readonly cameras: CameraDay[];
}

/**
 * Describes a summary of a single day
 * used to render the calendar
 */
export interface DaySummary {
  readonly day: string;
  readonly eventCount: number;
}

/**
 * Describes the status of
 * the footage indexing
 *
 * - `isGeneratingThumbnails` stays set between batches while there are clips waiting for a thumbnail
 * - `isThumbnailBatchRunning` is whether a batch of thumbnails is being generated right now
 * - `scannedAt` is the timestamp, in milliseconds, the last scan finished
 * - `thumbnailsGeneratedAt` is the timestamp, in milliseconds, the last thumbnail batch finished
 */
export interface IndexStatus {
  readonly isScanning: boolean;
  readonly hasScanned: boolean;
  readonly isGeneratingThumbnails: boolean;
  readonly isThumbnailBatchRunning: boolean;
  readonly scannedAt?: number;
  readonly thumbnailsGeneratedAt?: number;
  readonly error?: string;
}

/**
 * Describes the app settings, which are stored in
 * the database and shared by every browser
 *
 * - `scanInterval` is the number of minutes between each footage scan
 * - `thumbnailInterval` is the number of minutes between each thumbnail batch
 * - `isThumbnailsEnabled` is whether clip thumbnails are generated
 */
export interface Settings {
  readonly scanInterval: Interval;
  readonly thumbnailInterval: Interval;
  readonly isThumbnailsEnabled: boolean;
}

/**
 * Describes the playback preferences, which are stored
 * in a cookie so each browser has its own preferences
 *
 * - `speed` is the playback speed used when the page is loaded
 * - `isMuted` is whether the audio is muted when the page is loaded
 */
export interface Preferences {
  readonly speed: Speed;
  readonly isMuted: boolean;
}
