import { createDay, dbFind } from '../helpers';
import { ClipEntity } from '../types';
import { Day } from '../../types';

/**
 * Used to get every day that has footage, including the
 * number of events recorded on each day by every camera
 *
 * @returns The days sorted by date
 */
const getDays = async (): Promise<Day[]> => {
  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
  });

  const clipsByDay = Map.groupBy(clips, (clip) => clip.day);

  return [...clipsByDay.entries()]
    .toSorted(([first], [second]) => first.localeCompare(second))
    .map(([day, dayClips]) => createDay(day, dayClips));
};

export default getDays;
