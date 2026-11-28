import { z } from 'zod';
import { dbFind, findCameras } from '../helpers';
import { ClipEntity } from '../types';
import { DayData } from '../../types';
import { groupEvents } from '../../helpers';

/**
 * Used to get the events recorded by every camera on a
 * single day, in the order the cameras have been arranged in
 *
 * @param day The day in the `YYYYMMDD` format
 * @returns The day data
 */
const getDay = async (day: string): Promise<DayData> => {
  const validDay = z
    .string()
    .regex(/^\d{8}$/)
    .parse(day);

  const cameras = await findCameras();

  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
    query: {
      day: validDay,
    },
  });

  return {
    day: validDay,
    cameras: cameras.map(({ cameraId }) => {
      const cameraClips = clips
        .filter((clip) => clip.cameraId === cameraId)
        .map((clip) => {
          return {
            time: clip.time,
            start: clip.start,
            duration: clip.duration,
            hasThumbnail: clip.hasThumbnail,
          };
        });

      return {
        cameraId: cameraId,
        events: groupEvents(validDay, cameraClips),
      };
    }),
  };
};

export default getDay;
