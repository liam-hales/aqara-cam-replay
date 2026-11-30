import { FootageEvent, TimelineEvent } from '../types';
import { parseDay } from './day.helper';

/**
 * Describes the options for
 * the `toTimelineEvents` helper
 *
 * - `timeZone` is the time zone the cameras are set to, for example `Europe/London`
 */
interface TimelineEventsOptions {
  readonly day: string;
  readonly events: FootageEvent[];
  readonly timeZone: string;
}

/**
 * Used to convert the events returned by the API, which use UTC dates, into
 * the events used by the timeline and player, which use the number of seconds
 * into the day in the cameras' local time.
 *
 * The seconds are worked out from the wall clock time in the cameras' time
 * zone, rather than the time since midnight, so each clip lines up with the
 * time it is named after even on the days the clocks change.
 *
 * @param options The timeline events options
 * @returns The timeline events
 */
const toTimelineEvents = (options: TimelineEventsOptions): TimelineEvent[] => {
  const { day, events, timeZone } = options;
  const { year, month, date } = parseDay(day);

  const dayStart = Date.UTC(year, month, date);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  /**
   * Used to convert a UTC date into the number of
   * seconds into the day in the cameras' local time
   *
   * @param isoDate The ISO 8601 date
   * @returns The number of seconds into the day
   */
  const toSeconds = (isoDate: string): number => {
    const value = new Date(isoDate);
    const parts = new Map(
      formatter
        .formatToParts(value)
        .map((part) => [part.type, Number(part.value)]),
    );

    const wallClock = Date.UTC(
      parts.get('year') ?? 0,
      (parts.get('month') ?? 1) - 1,
      parts.get('day') ?? 1,
      parts.get('hour') ?? 0,
      parts.get('minute') ?? 0,
      parts.get('second') ?? 0,
      value.getUTCMilliseconds(),
    );

    return (wallClock - dayStart) / 1000;
  };

  return events.map((event) => {
    const start = toSeconds(event.startDate);

    return {
      id: event.id,
      cameraId: event.cameraId,
      start: start,
      end: start + event.duration,
      clips: event.clips.map((clip) => {
        return {
          id: clip.id,
          start: toSeconds(clip.startDate),
          duration: clip.duration,
          hasThumbnail: clip.hasThumbnail,
        };
      }),
    };
  });
};

export default toTimelineEvents;
