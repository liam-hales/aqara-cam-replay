import { RefObject } from 'react';
import { Camera, Day, JobStatus, Preferences, Settings, Speed, TimelineClip, TimelineEvent } from '../types';

/**
 * Describes the video slots used to play the footage, one slot plays
 * the current clip while the other preloads the next clip
 */
export type VideoSlot = 0 | 1;

/**
 * Describes the direction used when seeking, used to decide where
 * to land when the target position is in a gap between events
 */
export type SeekDirection = 'forward' | 'backward';

/**
 * Describes the options for
 * the `seek` player action
 */
export interface SeekOptions {
  readonly direction?: SeekDirection;
  readonly play?: boolean;
}

/**
 * Describes the player state
 * for the `PlayerContext`
 *
 * - `day` is the selected day in the `YYYY-MM-DD` format
 * - `dayEvents` is the events recorded on the selected day by every camera
 * - `events` is the events recorded on the selected day by the selected camera
 * - `seekCount` is the number of times the player has seeked, so a seek
 * can be told apart from playback moving the position
 */
export interface PlayerState {
  readonly environment: 'client' | 'server';
  readonly status: JobStatus;
  readonly settings: Settings;
  readonly preferences: Preferences;
  readonly cameras: Camera[];
  readonly days: Day[];
  readonly day?: string;
  readonly dayEvents: TimelineEvent[];
  readonly isLoadingDay: boolean;
  readonly cameraId?: string;
  readonly events: TimelineEvent[];
  readonly currentEvent?: TimelineEvent;
  readonly currentClip?: TimelineClip;
  readonly position: number;
  readonly seekCount: number;
  readonly isPlaying: boolean;
  readonly isBuffering: boolean;
  readonly isMuted: boolean;
  readonly speed: Speed;
  readonly activeSlot: VideoSlot;
  readonly videoRefs: readonly [
    RefObject<HTMLVideoElement | null>,
    RefObject<HTMLVideoElement | null>,
  ];
}

/**
 * Describes the player actions
 * for the `PlayerContext`
 */
export interface PlayerActions {
  /**
   * Used to update one or more of the app settings,
   * which are shared by every browser
   *
   * @param settings The settings to change
   */
  readonly updateSettings: (settings: Partial<Settings>) => Promise<void>;

  /**
   * Used to update one or more of the playback preferences,
   * which are saved in this browser and used on the next load
   *
   * @param preferences The preferences to change
   */
  readonly updatePreferences: (preferences: Partial<Preferences>) => void;

  /**
   * Used to scan the footage straight away
   * rather than waiting for the next scan
   */
  readonly scanNow: () => Promise<void>;

  /**
   * Used to generate the next batch of thumbnails
   * straight away rather than waiting for the next batch
   */
  readonly generateThumbnailsNow: () => Promise<void>;

  /**
   * Used to select the day to play
   * the footage from
   *
   * @param day The day in the `YYYY-MM-DD` format
   */
  readonly selectDay: (day: string) => Promise<void>;

  /**
   * Used to select the camera to play the footage from, keeping
   * the current position unless a new position is given
   *
   * @param cameraId The camera ID
   * @param position The position to play from
   */
  readonly selectCamera: (cameraId: string, position?: number) => void;

  /**
   * Used to assign a name
   * to a camera
   *
   * @param cameraId The camera ID
   * @param name The new camera name
   */
  readonly renameCamera: (cameraId: string, name: string) => Promise<void>;

  /**
   * Used to change the order the cameras are listed
   * in, which is also the order of the timeline lanes
   *
   * @param cameraIds The camera IDs in their new order
   */
  readonly reorderCameras: (cameraIds: string[]) => Promise<void>;

  /**
   * Used to seek to a position in the day, if the position is in a gap
   * between events then the closest event in the given direction is used
   *
   * @param position The number of seconds into the day
   * @param options The seek options
   */
  readonly seek: (position: number, options?: SeekOptions) => void;

  /**
   * Used to toggle between
   * playing and pausing
   */
  readonly togglePlay: () => void;

  /**
   * Used to set the
   * playback speed
   *
   * @param speed The playback speed
   */
  readonly setSpeed: (speed: Speed) => void;

  /**
   * Used to toggle the
   * audio on and off
   */
  readonly toggleMute: () => void;

  /**
   * Used to skip to the
   * start of the next event
   */
  readonly nextEvent: () => void;

  /**
   * Used to skip to the start of the current event,
   * or the previous event if already at the start
   */
  readonly previousEvent: () => void;

  /**
   * Used to handle a video slot
   * reaching the end of its clip
   *
   * @param slot The video slot
   */
  readonly handleEnded: (slot: VideoSlot) => void;

  /**
   * Used to handle a video slot
   * starting or stopping buffering
   *
   * @param slot The video slot
   * @param isBuffering Whether the video is buffering
   */
  readonly handleBuffering: (slot: VideoSlot, isBuffering: boolean) => void;
}
