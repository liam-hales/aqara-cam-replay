import { collectionNames } from '../constants';
import { Interval } from '../types';

/**
 * Describes the database
 * collection names
 */
export type CollectionName = (typeof collectionNames)[number];

/**
 * Describes the data stored with each record
 * in the `cameras` database collection
 *
 * - `order` is the position of the camera in the camera list, cameras
 * without an order, such as newly found cameras, are listed last
 */
export interface CameraEntity {
  readonly cameraId: string;
  name?: string;
  order?: number;
}

/**
 * Describes the data stored with each record
 * in the `clips` database collection
 */
export interface ClipEntity {
  readonly cameraId: string;
  readonly day: string;
  readonly time: string;
  readonly start: number;
  readonly duration: number;
  readonly size: number;
  hasThumbnail: boolean;
}

/**
 * Describes the data stored with each record in the `days` database
 * collection, used to track which day directories have been scanned
 */
export interface DayEntity {
  readonly cameraId: string;
  readonly day: string;
  modifiedAt: number;
}

/**
 * Describes the data stored with the single record in the `settings`
 * database collection, the record is only created once a setting is changed
 */
export interface SettingsEntity {
  scanInterval: Interval;
  thumbnailInterval: Interval;
  isThumbnailsEnabled: boolean;
}

/**
 * Describes the location of a single clip file
 * within the footage directory
 *
 * - `day` is the day directory name, for example `20260830`
 * - `time` is the file name without the extension, for example `001255`
 */
export interface ClipLocation {
  readonly cameraId: string;
  readonly day: string;
  readonly time: string;
}

/**
 * Describes a group of clips from a single camera which make up an event
 *
 * - `start` is the number of seconds into the day the first clip starts
 * - `end` is the number of seconds into the day the last clip ends
 */
export interface ClipGroup {
  readonly start: number;
  readonly end: number;
  readonly clips: ClipEntity[];
}
