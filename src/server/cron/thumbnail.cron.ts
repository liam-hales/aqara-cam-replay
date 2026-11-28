import { CronJob } from 'cron';
import { dbFind, dbFindOne, dbUpdate, generateThumbnail } from '../helpers';
import { indexStatus } from '../status';
import { ClipEntity } from '../types';
import { thumbnailBatchSize } from '../../constants';

/**
 * Used to track whether the thumbnail job is running
 * and whether `ffmpeg` is available on the host
 */
const state = {
  isRunning: false,
  isUnavailable: false,
};

/**
 * Used to generate clip thumbnails via a cron
 * job using the `cron` package under the hood
 *
 * - Runs every minute
 * - Generates thumbnails for the newest clips first, in batches
 * - Generates one thumbnail at a time to keep the CPU usage low
 */
const thumbnailCron = CronJob.from({
  cronTime: '* * * * *',
  waitForCompletion: true,
  start: false,
  onTick: async (): Promise<void> => {
    // If the job is already running or `ffmpeg` is
    // not available then there is nothing to do
    if (state.isRunning === true || state.isUnavailable === true) {
      return;
    }

    state.isRunning = true;

    try {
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

      indexStatus.isGeneratingThumbnails = (clips.length > 0);

      let generated = 0;

      for (const clip of clips) {
        const { cameraId, day, time } = clip;

        try {
          await generateThumbnail(clip);
          generated++;
        }
        catch (error) {
          // If `ffmpeg` is not installed then stop trying
          // to generate thumbnails until the app restarts
          if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
            state.isUnavailable = true;
            indexStatus.isGeneratingThumbnails = false;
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

      indexStatus.isGeneratingThumbnails = (remaining != null);
    }
    finally {
      state.isRunning = false;
    }
  },
});

export default thumbnailCron;
