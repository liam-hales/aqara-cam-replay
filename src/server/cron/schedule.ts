import { CronJob, CronTime } from 'cron';
import { toCronTime } from '../helpers';
import { Interval, Settings } from '../../types';
import scanCron from './scan.cron';
import thumbnailCron from './thumbnail.cron';

/**
 * Used to change how often a cron job runs, the job is only
 * rescheduled if the interval has changed
 *
 * _Note — Rescheduling a job does not stop a tick that
 * is already running, the new interval is used after it_
 *
 * @param job The cron job
 * @param interval The interval in minutes
 */
const rescheduleJob = (job: CronJob, interval: Interval): void => {
  const cronTime = toCronTime(interval);

  if (job.cronTime.source !== cronTime) {
    job.setTime(new CronTime(cronTime));
  }
};

/**
 * Used to schedule the cron jobs using the intervals from
 * the settings, called on startup and each time the
 * settings are updated
 *
 * @param settings The app settings
 */
export const scheduleCronJobs = (settings: Settings): void => {
  rescheduleJob(scanCron, settings.scanInterval);
  rescheduleJob(thumbnailCron, settings.thumbnailInterval);
};
