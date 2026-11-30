import { ClipEntity, ClipGroup } from '../types';
import { eventGapTolerance } from '../../constants';

/**
 * Used to group the clips recorded by a single camera into events. The cameras
 * split long recordings into multiple files, so clips that start within
 * `eventGapTolerance` seconds of the previous clip ending are grouped together
 *
 * @param clips The clips to group, which must all be from the same camera and day
 * @returns The clip groups in chronological order
 */
const groupClips = (clips: ClipEntity[]): ClipGroup[] => {
  const sorted = clips.toSorted((first, second) => first.start - second.start);

  return sorted.reduce<ClipGroup[]>((groups, clip) => {
    const previous = groups.at(-1);
    const clipEnd = clip.start + clip.duration;

    // If the clip starts within the gap tolerance of the
    // previous group ending then add it to that group
    if (previous != null && clip.start <= (previous.end + eventGapTolerance)) {
      return [
        ...groups.slice(0, -1),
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
      ...groups,
      {
        start: clip.start,
        end: clipEnd,
        clips: [clip],
      },
    ];
  }, []);
};

export default groupClips;
