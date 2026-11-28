import path from 'node:path';
import { readdir, rm, stat } from 'node:fs/promises';
import { getDataDir, getFootageDir } from '../env';
import { CameraEntity, ClipEntity, DayEntity } from '../types';
import { parseTime } from '../../helpers';
import { dbFind, dbFindOne, dbInsert, dbRemove } from './database';
import readDuration from './readDuration.helper';

/**
 * Describes the result of a footage scan
 */
interface ScanResult {
  readonly added: number;
  readonly removed: number;
}

/**
 * Used to store the paths of files that have failed to be read so
 * the failure is only logged once rather than on every scan
 */
const failedFiles = new Set<string>();

/**
 * Used to list the names of the directories within
 * a directory that match a given pattern
 *
 * @param dirPath The directory path
 * @param pattern The pattern the directory names must match
 * @returns The matching directory names
 */
const listDirs = async (dirPath: string, pattern: RegExp): Promise<string[]> => {
  const entries = await readdir(dirPath, {
    withFileTypes: true,
  });

  return entries
    .filter((entry) => entry.isDirectory() && pattern.test(entry.name))
    .map((entry) => entry.name);
};

/**
 * Used to remove the clips, scan state and thumbnails
 * for a camera day that no longer exists on the NAS
 *
 * @param cameraId The camera ID
 * @param day The day to remove
 * @returns The number of clips removed
 */
const removeDay = async (cameraId: string, day: string): Promise<number> => {
  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
    query: {
      cameraId: cameraId,
      day: day,
    },
  });

  await dbRemove<ClipEntity>({
    collectionName: 'clips',
    query: {
      cameraId: cameraId,
      day: day,
    },
  });

  await dbRemove<DayEntity>({
    collectionName: 'days',
    query: {
      cameraId: cameraId,
      day: day,
    },
  });

  await rm(path.join(getDataDir(), 'thumbnails', cameraId, day), {
    recursive: true,
    force: true,
  });

  return clips.length;
};

/**
 * Used to scan a single camera day directory and sync its clips with the database.
 * New clips are added and clips that no longer exist on the NAS are removed.
 *
 * @param cameraId The camera ID
 * @param day The day directory name
 * @returns The scan result and whether every clip was read successfully
 */
const scanDay = async (cameraId: string, day: string): Promise<ScanResult & { readonly isComplete: boolean; }> => {
  const dayPath = path.join(getFootageDir(), cameraId, day);

  const fileNames = await readdir(dayPath);
  const times = fileNames
    .filter((name) => /^\d{6}\.mp4$/i.test(name))
    .map((name) => name.slice(0, 6));

  const existing = await dbFind<ClipEntity>({
    collectionName: 'clips',
    query: {
      cameraId: cameraId,
      day: day,
    },
  });

  const existingTimes = new Set(existing.map((clip) => clip.time));
  const removedTimes = [...existingTimes].filter((time) => times.includes(time) === false);

  // Remove the clips that have been
  // deleted from the NAS
  for (const time of removedTimes) {
    await dbRemove<ClipEntity>({
      collectionName: 'clips',
      query: {
        cameraId: cameraId,
        day: day,
        time: time,
      },
    });

    await rm(path.join(getDataDir(), 'thumbnails', cameraId, day, `${time}.jpg`), {
      force: true,
    });
  }

  let added = 0;
  let isComplete = true;

  // Loop through the new clips, read their
  // duration and add them to the database
  for (const time of times) {
    const start = parseTime(time);

    if (existingTimes.has(time) || start == null) {
      continue;
    }

    const filePath = path.join(dayPath, `${time}.mp4`);

    try {
      const duration = await readDuration(filePath);
      const { size } = await stat(filePath);

      await dbInsert<ClipEntity>({
        collectionName: 'clips',
        payload: {
          cameraId: cameraId,
          day: day,
          time: time,
          start: start,
          duration: duration,
          size: size,
          hasThumbnail: false,
        },
      });

      failedFiles.delete(filePath);
      added++;
    }
    catch (error) {
      // The file is most likely still being copied to the NAS, so mark the day
      // as incomplete so it is scanned again the next time the job runs
      isComplete = false;

      if (failedFiles.has(filePath) === false) {
        failedFiles.add(filePath);
        console.warn(`Scan: Unable to read "${filePath}", will retry -> `, error);
      }
    }
  }

  return {
    added: added,
    removed: removedTimes.length,
    isComplete: isComplete,
  };
};

/**
 * Used to scan the footage directory and sync the cameras and clips with
 * the database. Each day directory is only re-scanned when its modified
 * time changes so the scan is quick even with a lot of footage.
 *
 * @returns The scan result
 */
const scanFootage = async (): Promise<ScanResult> => {
  const footageDir = getFootageDir();
  const cameraIds = await listDirs(footageDir, /^[^.]/);

  let added = 0;
  let removed = 0;

  for (const cameraId of cameraIds) {
    const camera = await dbFindOne<CameraEntity>({
      collectionName: 'cameras',
      query: {
        cameraId: cameraId,
      },
    });

    // If the camera does not exist in the
    // database then add it without a name
    if (camera == null) {
      console.info(`Scan: Found new camera "${cameraId}"`);
      await dbInsert<CameraEntity>({
        collectionName: 'cameras',
        payload: {
          cameraId: cameraId,
        },
      });
    }

    const days = await listDirs(path.join(footageDir, cameraId), /^\d{8}$/);
    const scannedDays = await dbFind<DayEntity>({
      collectionName: 'days',
      query: {
        cameraId: cameraId,
      },
    });

    // Remove any days that have
    // been deleted from the NAS
    for (const { day } of scannedDays) {
      if (days.includes(day) === false) {
        removed += await removeDay(cameraId, day);
      }
    }

    for (const day of days) {
      const { mtimeMs } = await stat(path.join(footageDir, cameraId, day));
      const scanned = scannedDays.find((item) => item.day === day);

      // If the day directory has not been modified
      // since it was last scanned then skip it
      if (scanned?.modifiedAt === mtimeMs) {
        continue;
      }

      const result = await scanDay(cameraId, day);

      added += result.added;
      removed += result.removed;

      await dbRemove<DayEntity>({
        collectionName: 'days',
        query: {
          cameraId: cameraId,
          day: day,
        },
      });

      // Only store the modified time if every clip was read successfully,
      // otherwise the day will be scanned again the next time the job runs
      await dbInsert<DayEntity>({
        collectionName: 'days',
        payload: {
          cameraId: cameraId,
          day: day,
          modifiedAt: (result.isComplete === true) ? mtimeMs : -1,
        },
      });
    }
  }

  // Remove the clips for any cameras that have been deleted from the NAS,
  // the camera itself is kept so its name is not lost if it comes back
  const allDays = await dbFind<DayEntity>({
    collectionName: 'days',
  });

  for (const { cameraId, day } of allDays) {
    if (cameraIds.includes(cameraId) === false) {
      removed += await removeDay(cameraId, day);
    }
  }

  return {
    added: added,
    removed: removed,
  };
};

export default scanFootage;
