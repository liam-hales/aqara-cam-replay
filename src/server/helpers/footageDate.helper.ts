/**
 * Used to convert a day directory name, for
 * example `20260830`, into a date such as `2026-08-30`
 *
 * @param day The day in the `YYYYMMDD` format
 * @returns The date in the `YYYY-MM-DD` format
 */
export const dayToDate = (day: string): string => {
  return [
    day.slice(0, 4),
    day.slice(4, 6),
    day.slice(6, 8),
  ].join('-');
};

/**
 * Used to convert a date, for example `2026-08-30`,
 * into a day directory name such as `20260830`
 *
 * @param date The date in the `YYYY-MM-DD` format
 * @returns The day in the `YYYYMMDD` format
 */
export const dateToDay = (date: string): string => {
  return date.replaceAll('-', '');
};

/**
 * Used to convert a time in the footage, which is in the cameras' local time,
 * into a date. The local time zone is set by the `TZ` environment variable,
 * which must match the time zone the cameras are set to.
 *
 * _Note — The seconds are added to the local midnight as wall clock time, so
 * the date matches the clip file name even on the days the clocks change_
 *
 * @param day The day in the `YYYYMMDD` format
 * @param seconds The number of seconds into the day
 * @returns The date
 */
export const toFootageDate = (day: string, seconds: number): Date => {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(4, 6)) - 1;
  const date = Number(day.slice(6, 8));

  return new Date(year, month, date, 0, 0, 0, Math.round(seconds * 1000));
};
