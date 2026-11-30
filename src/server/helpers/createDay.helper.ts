import { ClipEntity } from '../types';
import { Day } from '../../types';
import { dayToDate } from './footageDate.helper';
import groupClips from './groupClips.helper';

/**
 * Used to create the day returned by the API
 * from the clips recorded on that day
 *
 * @param day The day in the `YYYYMMDD` format
 * @param clips The clips recorded on the day by every camera
 * @returns The day
 */
const createDay = (day: string, clips: ClipEntity[]): Day => {
  const clipsByCamera = Map.groupBy(clips, (clip) => clip.cameraId);

  // The clips are grouped into events for each camera
  // separately, so the events are counted per camera
  const eventCount = [...clipsByCamera.values()].reduce((total, cameraClips) => {
    return total + groupClips(cameraClips).length;
  }, 0);

  return {
    date: dayToDate(day),
    eventCount: eventCount,
  };
};

export default createDay;
