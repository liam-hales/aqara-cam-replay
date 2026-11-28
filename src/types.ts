import { Ref } from 'react';
import { speeds } from './constants';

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
 */
export interface IndexStatus {
  readonly isScanning: boolean;
  readonly hasScanned: boolean;
  readonly isGeneratingThumbnails: boolean;
  readonly error?: string;
}
