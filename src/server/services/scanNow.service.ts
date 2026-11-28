import { scanCron, thumbnailCron } from '../cron';
import { indexStatus } from '../status';
import { IndexStatus } from '../../types';
import getStatus from './getStatus.service';

/**
 * Used to scan the footage straight away rather than waiting for
 * the next tick, followed by generating thumbnails for any new clips.
 *
 * The scan is not waited for as it can take a while, the scan job marks
 * itself as scanning as soon as it starts so the returned status shows it
 *
 * @returns The index status
 */
const scanNow = async (): Promise<IndexStatus> => {
  // If a scan is already in progress then
  // there is no need to start another one
  if (indexStatus.isScanning === false) {
    void (async (): Promise<void> => {
      await scanCron.fireOnTick();
      await thumbnailCron.fireOnTick();
    })();
  }

  return await getStatus();
};

export default scanNow;
