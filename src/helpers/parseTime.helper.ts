/**
 * Used to parse a clip time, which is the clip file name without
 * the extension such as `235712`, into the number of seconds into the day
 *
 * @param time The clip time in the `HHmmss` format
 * @returns The number of seconds into the day, or `undefined` if invalid
 */
const parseTime = (time: string): number | undefined => {
  const match = /^(\d{2})(\d{2})(\d{2})$/.exec(time);

  // If the time does not match the
  // expected format then it is invalid
  if (match == null) {
    return undefined;
  }

  const [hours, minutes, seconds] = match
    .slice(1)
    .map((value) => Number(value));

  if (hours > 23 || minutes > 59 || seconds > 59) {
    return undefined;
  }

  return (hours * 3600) + (minutes * 60) + seconds;
};

export default parseTime;
