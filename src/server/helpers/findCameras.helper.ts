import { CameraEntity } from '../types';
import dbFind from './database/dbFind.helper';

/**
 * Used to find all of the cameras in the order they have been arranged
 * in, cameras without an order, such as newly found cameras, are put
 * last and sorted by their ID
 *
 * @returns The camera entities in order
 */
const findCameras = async (): Promise<CameraEntity[]> => {
  const cameras = await dbFind<CameraEntity>({
    collectionName: 'cameras',
    sort: {
      by: 'cameraId',
    },
  });

  // The sort is stable so cameras with
  // the same order stay sorted by their ID
  return cameras.toSorted((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
};

export default findCameras;
