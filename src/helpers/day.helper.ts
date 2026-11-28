/**
 * Describes the parts of a day
 */
interface DayParts {
  readonly year: number;
  readonly month: number;
  readonly date: number;
}

/**
 * Used to parse a day directory name,
 * for example `20260830`, into its parts
 *
 * @param day The day in the `YYYYMMDD` format
 * @returns The day parts, where `month` is zero based
 */
export const parseDay = (day: string): DayParts => {
  return {
    year: Number(day.slice(0, 4)),
    month: Number(day.slice(4, 6)) - 1,
    date: Number(day.slice(6, 8)),
  };
};

/**
 * Used to convert day parts into a day
 * directory name, for example `20260830`
 *
 * @param parts The day parts, where `month` is zero based
 * @returns The day in the `YYYYMMDD` format
 */
export const toDay = (parts: DayParts): string => {
  const { year, month, date } = parts;

  return [
    `${year}`,
    `${month + 1}`.padStart(2, '0'),
    `${date}`.padStart(2, '0'),
  ].join('');
};

/**
 * Used to format a day directory name into
 * a human readable date, for example `Sun 30 Aug 2026`
 *
 * _Note — The date is formatted in UTC as the footage file names
 * are already in local time and should not be converted_
 *
 * @param day The day in the `YYYYMMDD` format
 * @param options The `Intl.DateTimeFormat` options
 * @returns The formatted date
 */
export const formatDay = (day: string, options?: Intl.DateTimeFormatOptions): string => {
  const { year, month, date } = parseDay(day);

  return new Intl.DateTimeFormat('en-GB', options ?? {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
    .format(Date.UTC(year, month, date))
    .replace(',', '');
};
