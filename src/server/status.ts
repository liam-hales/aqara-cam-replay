import { IndexStatus } from '../types';

/**
 * Describes the mutable index status store
 */
type IndexStatusStore = {
  -readonly [K in keyof IndexStatus]: IndexStatus[K];
};

/**
 * Used to store the index status on `globalThis` so the
 * same status is shared across every Next.js bundle
 */
const globalStore = globalThis as typeof globalThis & {
  indexStatus?: IndexStatusStore;
};

/**
 * The status of the footage indexing, updated by the
 * `scanCron` and `thumbnailCron` jobs each time they run
 */
export const indexStatus: IndexStatusStore = globalStore.indexStatus ?? {
  isScanning: false,
  hasScanned: false,
  isGeneratingThumbnails: false,
  isThumbnailBatchRunning: false,
};

globalStore.indexStatus = indexStatus;
