/**
 * Used to format a number of seconds into the
 * day as a time, for example `23:57:12`
 *
 * @param seconds The number of seconds into the day
 * @param showSeconds Whether to include the seconds
 * @returns The formatted time
 */
const formatTime = (seconds: number, showSeconds: boolean = true): string => {
  const total = Math.max(Math.floor(seconds), 0);

  const parts = [
    Math.floor(total / 3600),
    Math.floor((total % 3600) / 60),
    ...(showSeconds === true) ? [total % 60] : [],
  ];

  return parts
    .map((part) => `${part}`.padStart(2, '0'))
    .join(':');
};

export default formatTime;
