import { dbFind } from '../helpers';
import { ClipEntity } from '../types';
import { DaySummary } from '../../types';
import { groupEvents } from '../../helpers';

/**
 * Used to get a summary of every day that has footage,
 * including the total number of events across all cameras
 *
 * @returns The day summaries sorted by day
 */
const getDays = async (): Promise<DaySummary[]> => {
  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
  });

  // Group the clips by day and camera so the
  // events can be counted for each camera
  const groups = clips.reduce<Map<string, ClipEntity[]>>((map, clip) => {
    const key = `${clip.day}/${clip.cameraId}`;
    const group = map.get(key) ?? [];

    group.push(clip);
    map.set(key, group);

    return map;
  }, new Map());

  const counts = [...groups.entries()].reduce<Map<string, number>>((map, [key, group]) => {
    const [day] = key.split('/');
    const events = groupEvents(day, group);

    map.set(day, (map.get(day) ?? 0) + events.length);
    return map;
  }, new Map());

  return [...counts.entries()]
    .map(([day, eventCount]) => {
      return {
        day: day,
        eventCount: eventCount,
      };
    })
    .sort((first, second) => first.day.localeCompare(second.day));
};

export default getDays;
