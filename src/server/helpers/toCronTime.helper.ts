import { Interval } from '../../types';

/**
 * Used to convert an interval, in minutes, into the cron
 * expression used to run a cron job at that interval
 *
 * _Note — Only intervals that divide evenly into an hour, plus
 * the hour itself, are supported as the intervals are aligned
 * to the start of each hour_
 *
 * @param interval The interval in minutes
 * @returns The cron expression, for example `*\/5 * * * *`
 * @example
 *
 * toCronTime(1); // '* * * * *'
 * toCronTime(15); // '*\/15 * * * *'
 * toCronTime(60); // '0 * * * *'
 */
const toCronTime = (interval: Interval): string => {
  if (interval === 1) {
    return '* * * * *';
  }

  return (interval < 60) ? `*/${interval} * * * *` : '0 * * * *';
};

export default toCronTime;
