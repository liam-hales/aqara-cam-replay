import { CronJob } from 'cron';
import { scanCron, thumbnailCron } from '../cron';
import { findSettings } from '../helpers';
import { jobStatus } from '../status';
import { JobStatus } from '../../types';

/**
 * Used to get the date a cron job is next due to run
 *
 * @param job The cron job
 * @returns The ISO 8601 date in UTC, or `null` if the job has not been started
 */
const getNextRunDate = (job: CronJob): string | null => {
  if (job.isActive === false) {
    return null;
  }

  return job
    .nextDate()
    .toJSDate()
    .toISOString();
};

/**
 * Used to get the status of the
 * footage scan and thumbnail jobs
 *
 * @returns The job status
 */
const getStatus = async (): Promise<JobStatus> => {
  const { scan, thumbnails } = jobStatus;
  const { isThumbnailsEnabled } = await findSettings();

  return {
    scan: {
      isRunning: scan.isRunning,
      nextRunDate: getNextRunDate(scanCron),
      lastRun: scan.lastRun,
    },
    thumbnails: {
      isRunning: thumbnails.isRunning,
      isPending: thumbnails.isPending,
      nextRunDate: (isThumbnailsEnabled === true) ? getNextRunDate(thumbnailCron) : null,
      lastRun: thumbnails.lastRun,
    },
  };
};

export default getStatus;
