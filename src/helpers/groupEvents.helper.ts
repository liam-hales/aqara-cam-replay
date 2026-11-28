import { Clip, FootageEvent } from '../types';
import { eventGapTolerance } from '../constants';

/**
 * Used to group clips into events. The cameras split long recordings
 * into multiple files, so clips that start within `eventGapTolerance`
 * seconds of the previous clip ending are grouped into the same event
 *
 * @param day The day the clips were recorded
 * @param clips The clips to group
 * @returns The grouped events in chronological order
 */
const groupEvents = (day: string, clips: Clip[]): FootageEvent[] => {
  const sorted = [...clips].sort((first, second) => first.start - second.start);

  return sorted.reduce<FootageEvent[]>((events, clip) => {
    const previous = events.at(-1);
    const clipEnd = clip.start + clip.duration;

    // If the clip starts within the gap tolerance of the
    // previous event ending then add it to that event
    if (previous != null && clip.start <= (previous.end + eventGapTolerance)) {
      return [
        ...events.slice(0, -1),
        {
          ...previous,
          end: Math.max(previous.end, clipEnd),
          clips: [
            ...previous.clips,
            clip,
          ],
        },
      ];
    }

    return [
      ...events,
      {
        id: `${day}-${clip.time}`,
        start: clip.start,
        end: clipEnd,
        clips: [clip],
      },
    ];
  }, []);
};

export default groupEvents;
