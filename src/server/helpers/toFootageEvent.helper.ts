import { ClipEntity, ClipGroup } from '../types';
import { Clip, FootageEvent } from '../../types';
import { toFootageDate } from './footageDate.helper';
import { toClipId } from './clipId.helper';

/**
 * Used to add a number of seconds to a date, rounded
 * to the nearest millisecond, and format it in UTC
 *
 * @param date The date
 * @param seconds The number of seconds to add
 * @returns The ISO 8601 date in UTC
 */
const addSeconds = (date: Date, seconds: number): string => {
  return new Date(date.getTime() + Math.round(seconds * 1000)).toISOString();
};

/**
 * Used to convert a clip entity
 * into the clip returned by the API
 *
 * @param clip The clip entity
 * @returns The clip
 */
const toClip = (clip: ClipEntity): Clip => {
  const startDate = toFootageDate(clip.day, clip.start);

  return {
    id: toClipId(clip.day, clip.time),
    startDate: startDate.toISOString(),
    endDate: addSeconds(startDate, clip.duration),
    duration: clip.duration,
    hasThumbnail: clip.hasThumbnail,
  };
};

/**
 * Used to convert a group of clips
 * into the event returned by the API
 *
 * @param group The clip group
 * @returns The event
 */
const toFootageEvent = (group: ClipGroup): FootageEvent => {
  const [first] = group.clips;

  const startDate = toFootageDate(first.day, group.start);
  const duration = Math.round((group.end - group.start) * 1000) / 1000;

  return {
    id: toClipId(first.day, first.time),
    cameraId: first.cameraId,
    startDate: startDate.toISOString(),
    endDate: addSeconds(startDate, duration),
    duration: duration,
    clips: group.clips.map(toClip),
  };
};

export default toFootageEvent;
