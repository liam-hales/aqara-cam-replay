import { ScanRun, ThumbnailRun } from '../types';

/**
 * Describes the mutable job status store, the next run
 * dates are read from the cron jobs when the status is requested
 */
interface JobStatusStore {
  readonly scan: {
    isRunning: boolean;
    lastRun: ScanRun | null;
  };
  readonly thumbnails: {
    isRunning: boolean;
    isPending: boolean;
    lastRun: ThumbnailRun | null;
  };
}

/**
 * Used to store the job status on `globalThis` so the
 * same status is shared across every Next.js bundle
 */
const globalStore = globalThis as typeof globalThis & {
  jobStatus?: JobStatusStore;
};

/**
 * The status of the footage scan and thumbnail jobs, updated
 * by the `scanCron` and `thumbnailCron` jobs each time they run
 */
export const jobStatus: JobStatusStore = globalStore.jobStatus ?? {
  scan: {
    isRunning: false,
    lastRun: null,
  },
  thumbnails: {
    isRunning: false,
    isPending: false,
    lastRun: null,
  },
};

globalStore.jobStatus = jobStatus;
