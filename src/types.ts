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
 *
 * - `name` is `null` until the camera has been named
 */
export interface Camera {
  readonly id: string;
  readonly name: string | null;
}

/**
 * Describes a single video file recorded by a camera
 *
 * - `id` is the day directory name and the file name joined, for example `20260830-001255`
 * - `startDate` and `endDate` are the ISO 8601 dates, in UTC, the footage starts and ends
 * - `duration` is the length of the footage in seconds
 */
export interface Clip {
  readonly id: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly duration: number;
  readonly hasThumbnail: boolean;
}

/**
 * Describes a single event which consists of one or more clips, events
 * are split across multiple files when the recording is long enough
 *
 * - `id` is the ID of the first clip, for example `20260830-001255`
 * - `startDate` and `endDate` are the ISO 8601 dates, in UTC, the event starts and ends
 * - `duration` is the length of the event in seconds, including any gaps between the clips
 */
export interface FootageEvent {
  readonly id: string;
  readonly cameraId: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly duration: number;
  readonly clips: Clip[];
}

/**
 * Describes a single day that has footage
 *
 * - `date` is the day the footage was recorded in the cameras' local time, for example `2026-08-30`
 * - `eventCount` is the number of events recorded on the day by every camera
 */
export interface Day {
  readonly date: string;
  readonly eventCount: number;
}

/**
 * Describes the result of the
 * last footage scan
 *
 * - `finishDate` is the ISO 8601 date, in UTC, the scan finished
 * - `error` is the error message if the scan failed
 */
export interface ScanRun {
  readonly finishDate: string;
  readonly addedCount: number;
  readonly removedCount: number;
  readonly error: string | null;
}

/**
 * Describes the result of the
 * last thumbnail batch
 *
 * - `finishDate` is the ISO 8601 date, in UTC, the batch finished
 * - `error` is the error message if the batch failed
 */
export interface ThumbnailRun {
  readonly finishDate: string;
  readonly generatedCount: number;
  readonly error: string | null;
}

/**
 * Describes the status of
 * the footage scan job
 *
 * - `nextRunDate` is the ISO 8601 date, in UTC, the next scan is due
 * - `lastRun` is `null` until the first scan has finished
 */
export interface ScanStatus {
  readonly isRunning: boolean;
  readonly nextRunDate: string | null;
  readonly lastRun: ScanRun | null;
}

/**
 * Describes the status of
 * the thumbnail job
 *
 * - `isPending` stays set between batches while there are clips waiting for a thumbnail
 * - `nextRunDate` is the ISO 8601 date, in UTC, the next batch is due, `null` while thumbnails are turned off
 * - `lastRun` is `null` until the first batch has finished
 */
export interface ThumbnailStatus {
  readonly isRunning: boolean;
  readonly isPending: boolean;
  readonly nextRunDate: string | null;
  readonly lastRun: ThumbnailRun | null;
}

/**
 * Describes the status of the
 * footage scan and thumbnail jobs
 */
export interface JobStatus {
  readonly scan: ScanStatus;
  readonly thumbnails: ThumbnailStatus;
}

/**
 * Describes a single clip as used by the timeline and player
 *
 * - `start` is the number of seconds into the day the footage starts
 * - `duration` is the length of the footage in seconds
 */
export interface TimelineClip {
  readonly id: string;
  readonly start: number;
  readonly duration: number;
  readonly hasThumbnail: boolean;
}

/**
 * Describes a single event as used by the timeline and player
 *
 * - `start` is the number of seconds into the day the event starts
 * - `end` is the number of seconds into the day the event ends
 */
export interface TimelineEvent {
  readonly id: string;
  readonly cameraId: string;
  readonly start: number;
  readonly end: number;
  readonly clips: TimelineClip[];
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
