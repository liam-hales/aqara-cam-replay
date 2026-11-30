import path from 'node:path';
import { getDataDir, getFootageDir } from '../env';
import { ClipLocation } from '../types';

/**
 * Used to resolve the absolute path to a
 * clip video file within the footage directory
 *
 * @param params The clip location
 * @returns The absolute clip file path
 */
export const resolveClipPath = (params: ClipLocation): string => {
  const { cameraId, day, time } = params;

  const footageDir = getFootageDir();
  const filePath = path.join(footageDir, cameraId, day, `${time}.mp4`);

  // Make sure the resolved path is within the footage
  // directory to protect against path traversal
  if (filePath.startsWith(`${footageDir}${path.sep}`) === false) {
    throw new Error('Invalid clip path');
  }

  return filePath;
};

/**
 * Used to resolve the absolute path to a clip
 * thumbnail image within the data directory
 *
 * @param params The clip location
 * @returns The absolute thumbnail file path
 */
export const resolveThumbnailPath = (params: ClipLocation): string => {
  const { cameraId, day, time } = params;

  const thumbnailDir = path.join(getDataDir(), 'thumbnails');
  const filePath = path.join(thumbnailDir, cameraId, day, `${time}.jpg`);

  // Make sure the resolved path is within the thumbnail
  // directory to protect against path traversal
  if (filePath.startsWith(`${thumbnailDir}${path.sep}`) === false) {
    throw new Error('Invalid thumbnail path');
  }

  return filePath;
};
