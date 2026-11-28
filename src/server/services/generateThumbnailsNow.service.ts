import { dbFindOne, findSettings } from '../helpers';
import { thumbnailCron } from '../cron';
import { indexStatus } from '../status';
import { ClipEntity } from '../types';
import { IndexStatus } from '../../types';
import getStatus from './getStatus.service';

/**
 * Used to generate the next batch of thumbnails straight
 * away rather than waiting for the next tick.
 *
 * If there are clips waiting for a thumbnail then the batch is not waited for
 * as it can take a while, the batch marks itself as running as soon as it
 * starts so the returned status shows it. If there are none then the run is
 * quick so it is waited for, which means the returned status has the new
 * last run time.
 *
 * @returns The index status
 */
const generateThumbnailsNow = async (): Promise<IndexStatus> => {
  const { isThumbnailsEnabled } = await findSettings();

  // If thumbnails are turned off or a batch is already
  // running then there is no need to start another one
  if (isThumbnailsEnabled === false || indexStatus.isThumbnailBatchRunning === true) {
    return await getStatus();
  }

  const waiting = await dbFindOne<ClipEntity>({
    collectionName: 'clips',
    query: {
      hasThumbnail: false,
    },
  });

  if (waiting == null) {
    await thumbnailCron.fireOnTick();
  }
  else {
    void thumbnailCron.fireOnTick();
  }

  return await getStatus();
};

export default generateThumbnailsNow;
