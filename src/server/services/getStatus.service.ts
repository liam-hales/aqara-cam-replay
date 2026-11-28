import { indexStatus } from '../status';
import { IndexStatus } from '../../types';

/**
 * Used to get the status of the footage indexing
 *
 * @returns The index status
 */
const getStatus = async (): Promise<IndexStatus> => {
  return {
    isScanning: indexStatus.isScanning,
    hasScanned: indexStatus.hasScanned,
    isGeneratingThumbnails: indexStatus.isGeneratingThumbnails,
    isThumbnailBatchRunning: indexStatus.isThumbnailBatchRunning,
    scannedAt: indexStatus.scannedAt,
    thumbnailsGeneratedAt: indexStatus.thumbnailsGeneratedAt,
    error: indexStatus.error,
  };
};

export default getStatus;
