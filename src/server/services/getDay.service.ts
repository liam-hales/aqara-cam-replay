import { createDay, dateToDay, dbFind } from '../helpers';
import { ClipEntity } from '../types';
import { Day } from '../../types';
import { routeParamsSchema } from '../../schemas';

/**
 * Used to get a single day that has footage, including the
 * number of events recorded on the day by every camera
 *
 * @param date The date in the `YYYY-MM-DD` format
 * @returns The day or `undefined` if there is no footage on the day
 */
const getDay = async (date: string): Promise<Day | undefined> => {
  const day = dateToDay(routeParamsSchema.shape.date.parse(date));

  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
    query: {
      day: day,
    },
  });

  if (clips.length === 0) {
    return undefined;
  }

  return createDay(day, clips);
};

export default getDay;
