/**
 * Describes the parts of a day
 */
interface DayParts {
  readonly year: number;
  readonly month: number;
  readonly date: number;
}

/**
 * Used to parse a day, for example
 * `2026-08-30`, into its parts
 *
 * @param day The day in the `YYYY-MM-DD` format
 * @returns The day parts, where `month` is zero based
 */
export const parseDay = (day: string): DayParts => {
  const [year, month, date] = day
    .split('-')
    .map((part) => Number(part));

  return {
    year: year,
    month: month - 1,
    date: date,
  };
};

/**
 * Used to convert day parts into
 * a day, for example `2026-08-30`
 *
 * @param parts The day parts, where `month` is zero based
 * @returns The day in the `YYYY-MM-DD` format
 */
export const toDay = (parts: DayParts): string => {
  const { year, month, date } = parts;

  return [
    `${year}`,
    `${month + 1}`.padStart(2, '0'),
    `${date}`.padStart(2, '0'),
  ].join('-');
};

/**
 * Used to format a day into a human
 * readable date, for example `Sun 30 Aug 2026`
 *
 * _Note — The date is formatted in UTC as the day is
 * already in the cameras' local time and should not be converted_
 *
 * @param day The day in the `YYYY-MM-DD` format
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
