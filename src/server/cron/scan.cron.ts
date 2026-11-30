import { CronJob } from 'cron';
import { scanFootage, toCronTime } from '../helpers';
import { jobStatus } from '../status';
import { defaultSettings } from '../../constants';

/**
 * Used to store the cron job on `globalThis` so the job started in
 * `instrumentation.ts` is the same job the route handlers reschedule
 */
const globalStore = globalThis as typeof globalThis & {
  scanCron?: CronJob;
};

/**
 * Used to scan the footage on the NAS via a cron
 * job using the `cron` package under the hood
 *
 * - Runs every minute by default, set by the `scanInterval` setting
 * - Scans the footage directory for new and deleted clips
 * - Syncs the `cameras`, `clips` and `days` database collections
 */
const scanCron = globalStore.scanCron ?? CronJob.from({
  cronTime: toCronTime(defaultSettings.scanInterval),
  waitForCompletion: true,
  start: false,
  onTick: async (): Promise<void> => {
    // If a scan is already in progress then skip
    // this tick to avoid scanning twice at once
    if (jobStatus.scan.isRunning === true) {
      return;
    }

    jobStatus.scan.isRunning = true;

    try {
      const { added, removed } = await scanFootage();

      if (added > 0 || removed > 0) {
        console.info(`Scan: Added ${added} and removed ${removed} clip(s)`);
      }

      jobStatus.scan.lastRun = {
        finishDate: new Date().toISOString(),
        addedCount: added,
        removedCount: removed,
        error: null,
      };
    }
    catch (error) {
      console.error('Scan: Failed to scan footage -> ', error);

      // The number of clips added and removed before
      // the scan failed is not known, so they are not counted
      jobStatus.scan.lastRun = {
        finishDate: new Date().toISOString(),
        addedCount: 0,
        removedCount: 0,
        error: (error instanceof Error) ? error.message : 'Unknown error',
      };
    }
    finally {
      jobStatus.scan.isRunning = false;
    }
  },
});

globalStore.scanCron = scanCron;

export default scanCron;
