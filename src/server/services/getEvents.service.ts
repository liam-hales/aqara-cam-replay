import { dateToDay, dbFind, findCameras, groupClips, toFootageEvent } from '../helpers';
import { ClipEntity } from '../types';
import { FootageEvent } from '../../types';
import { routeParamsSchema } from '../../schemas';

/**
 * Describes the options for
 * the `getEvents` service
 *
 * - `cameraId` is used to only get the events recorded by a single camera
 */
interface GetEventsOptions {
  readonly date: string;
  readonly cameraId?: string;
}

/**
 * The schema used to validate
 * the get events options
 */
const optionsSchema = routeParamsSchema
  .pick({
    date: true,
    cameraId: true,
  })
  .partial({
    cameraId: true,
  });

/**
 * Used to get the events recorded on a single day by every camera, or a
 * single camera, sorted by the time they start. Events that start at the
 * same time are sorted by the order the cameras have been arranged in.
 *
 * @param options The get events options
 * @returns The events, which is empty if there is no footage on the day
 */
const getEvents = async (options: GetEventsOptions): Promise<FootageEvent[]> => {
  const { date, cameraId } = optionsSchema.parse(options);

  const [cameras, clips] = await Promise.all([
    findCameras(),
    dbFind<ClipEntity>({
      collectionName: 'clips',
      query: {
        day: dateToDay(date),
        ...(cameraId != null)
          ? {
              cameraId: cameraId,
            }
          : {},
      },
    }),
  ]);

  const cameraOrder = cameras.map((camera) => camera.cameraId);
  const clipsByCamera = Map.groupBy(clips, (clip) => clip.cameraId);

  return [...clipsByCamera.values()]
    .flatMap((cameraClips) => groupClips(cameraClips))
    .toSorted((first, second) => {
      if (first.start !== second.start) {
        return first.start - second.start;
      }

      const firstOrder = cameraOrder.indexOf(first.clips[0].cameraId);
      const secondOrder = cameraOrder.indexOf(second.clips[0].cameraId);

      return firstOrder - secondOrder;
    })
    .map((group) => toFootageEvent(group));
};

export default getEvents;
