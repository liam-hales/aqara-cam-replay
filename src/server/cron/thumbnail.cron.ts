import { CronJob } from 'cron';
import { dbFind, dbFindOne, dbUpdate, findSettings, generateThumbnail, toCronTime } from '../helpers';
import { jobStatus } from '../status';
import { ClipEntity } from '../types';
import { defaultSettings, thumbnailBatchSize } from '../../constants';

/**
 * Used to store the cron job on `globalThis` so the job started in
 * `instrumentation.ts` is the same job the route handlers reschedule
 */
const globalStore = globalThis as typeof globalThis & {
  thumbnailCron?: CronJob;
};

/**
 * Used to track whether `ffmpeg` is available on the host, whether
 * a batch is running is tracked in the job status instead
 */
const state = {
  isUnavailable: false,
};

/**
 * Used to check whether thumbnails are turned on in the settings, checked
 * before each thumbnail so turning them off stops the current batch
 *
 * @returns Whether thumbnails are turned on
 */
const isEnabled = async (): Promise<boolean> => {
  const { isThumbnailsEnabled } = await findSettings();
  return isThumbnailsEnabled;
};

/**
 * Used to generate clip thumbnails via a cron
 * job using the `cron` package under the hood
 *
 * - Runs every minute by default, set by the `thumbnailInterval` setting
 * - Does nothing while the `isThumbnailsEnabled` setting is turned off
 * - Generates thumbnails for the newest clips first, in batches
 * - Generates one thumbnail at a time to keep the CPU usage low
 */
const thumbnailCron = globalStore.thumbnailCron ?? CronJob.from({
  cronTime: toCronTime(defaultSettings.thumbnailInterval),
  waitForCompletion: true,
  start: false,
  onTick: async (): Promise<void> => {
    // If a batch is already running or `ffmpeg` is
    // not available then there is nothing to do
    if (jobStatus.thumbnails.isRunning === true || state.isUnavailable === true) {
      return;
    }

    jobStatus.thumbnails.isRunning = true;

    try {
      // If thumbnails have been turned off in
      // the settings then there is nothing to do
      if ((await isEnabled()) === false) {
        jobStatus.thumbnails.isPending = false;
        return;
      }

      const clips = await dbFind<ClipEntity>({
        collectionName: 'clips',
        query: {
          hasThumbnail: false,
        },
        sort: {
          by: 'day',
          order: 'desc',
        },
        limit: thumbnailBatchSize,
      });

      jobStatus.thumbnails.isPending = (clips.length > 0);

      let generated = 0;

      for (const clip of clips) {
        const { cameraId, day, time } = clip;

        // Stop part way through the batch if
        // thumbnails have been turned off
        if ((await isEnabled()) === false) {
          break;
        }

        try {
          await generateThumbnail(clip);
          generated++;
        }
        catch (error) {
          // If `ffmpeg` is not installed then stop trying
          // to generate thumbnails until the app restarts
          if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            state.isUnavailable = true;
            jobStatus.thumbnails.isPending = false;
            jobStatus.thumbnails.lastRun = {
              finishDate: new Date().toISOString(),
              generatedCount: generated,
              error: 'FFmpeg is not installed',
            };

            console.error('Thumbnails: "ffmpeg" is not installed, thumbnails will not be generated');
            return;
          }

          console.warn(`Thumbnails: Failed to generate thumbnail for "${cameraId}/${day}/${time}" -> `, error);
        }

        // Mark the clip as having a thumbnail, even if it failed,
        // so a broken clip is not retried every time the job runs
        await dbUpdate<ClipEntity>({
          collectionName: 'clips',
          query: {
            cameraId: cameraId,
            day: day,
            time: time,
          },
          update: (entity) => {
            entity.hasThumbnail = true;
          },
        });
      }

      if (generated > 0) {
        console.info(`Thumbnails: Generated ${generated} thumbnail(s)`);
      }

      // Keep the status set while there are still clips left for the next
      // batch so it does not switch off in the gap between each batch
      const remaining = await dbFindOne<ClipEntity>({
        collectionName: 'clips',
        query: {
          hasThumbnail: false,
        },
      });

      jobStatus.thumbnails.isPending = (remaining != null && (await isEnabled()) === true);
      jobStatus.thumbnails.lastRun = {
        finishDate: new Date().toISOString(),
        generatedCount: generated,
        error: null,
      };
    }
    finally {
      jobStatus.thumbnails.isRunning = false;
    }
  },
});

globalStore.thumbnailCron = thumbnailCron;

export default thumbnailCron;
