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
    error: indexStatus.error,
  };
};

export default getStatus;
