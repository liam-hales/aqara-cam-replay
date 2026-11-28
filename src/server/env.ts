import path from 'node:path';

/**
 * Used to get the absolute path to the Aqara footage directory, which
 * contains a directory for each camera, for example `/mnt/nas/aqara_video`
 *
 * @returns The absolute footage directory path
 */
export const getFootageDir = (): string => {
  const footageDir = process.env.FOOTAGE_DIR;

  // Make sure the `FOOTAGE_DIR` environment
  // variable has been set
  if (footageDir == null) {
    throw new Error('The "FOOTAGE_DIR" environment variable is required');
  }

  return path.resolve(/* turbopackIgnore: true */ process.cwd(), footageDir);
};

/**
 * Used to get the absolute path to the data directory
 * used to store the database and the thumbnails
 *
 * @returns The absolute data directory path
 */
export const getDataDir = (): string => {
  const dataDir = process.env.DATA_DIR ?? './data';
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), dataDir);
};
