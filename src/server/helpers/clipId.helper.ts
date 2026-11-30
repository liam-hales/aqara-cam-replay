import { ClipLocation } from '../types';

/**
 * Used to create the ID for a clip, which is the day directory
 * name and clip file name joined, for example `20260830-001255`
 *
 * @param day The day in the `YYYYMMDD` format
 * @param time The clip file name without the extension
 * @returns The clip ID
 */
export const toClipId = (day: string, time: string): string => {
  return `${day}-${time}`;
};

/**
 * Used to get the location of a clip file
 * from the camera ID and the clip ID
 *
 * _Note — The clip ID must already be validated
 * using the `routeParamsSchema` before calling this_
 *
 * @param cameraId The camera ID
 * @param clipId The clip ID, for example `20260830-001255`
 * @returns The clip location
 */
export const toClipLocation = (cameraId: string, clipId: string): ClipLocation => {
  const [day, time] = clipId.split('-');

  return {
    cameraId: cameraId,
    day: day,
    time: time,
  };
};
