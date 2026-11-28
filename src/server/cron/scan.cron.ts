import { CronJob } from 'cron';
import { scanFootage } from '../helpers';
import { indexStatus } from '../status';

/**
 * Used to index the footage on the NAS via a cron
 * job using the `cron` package under the hood
 *
 * - Runs every minute
 * - Scans the footage directory for new and deleted clips
 * - Syncs the `cameras`, `clips` and `days` database collections
 */
const scanCron = CronJob.from({
  cronTime: '* * * * *',
  waitForCompletion: true,
  start: false,
  onTick: async (): Promise<void> => {
    // If a scan is already in progress then skip
    // this tick to avoid scanning twice at once
    if (indexStatus.isScanning === true) {
      return;
    }

    indexStatus.isScanning = true;

    try {
      const { added, removed } = await scanFootage();

      if (added > 0 || removed > 0) {
        console.info(`Scan: Added ${added} and removed ${removed} clip(s)`);
      }

      indexStatus.error = undefined;
    }
    catch (error) {
      console.error('Scan: Failed to scan footage -> ', error);
      indexStatus.error = (error instanceof Error) ? error.message : 'Unknown error';
    }
    finally {
      indexStatus.isScanning = false;
      indexStatus.hasScanned = true;
    }
  },
});

export default scanCron;
