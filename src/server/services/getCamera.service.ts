import { dbFindOne } from '../helpers';
import { CameraEntity } from '../types';
import { Camera } from '../../types';

/**
 * Used to get a single camera
 * that has been found in the
 * footage directory
 *
 * @param cameraId The camera directory name
 * @returns The camera or `undefined` if not found
 */
const getCamera = async (cameraId: string): Promise<Camera | undefined> => {
  const camera = await dbFindOne<CameraEntity>({
    collectionName: 'cameras',
    query: {
      cameraId: cameraId,
    },
  });

  if (camera == null) {
    return undefined;
  }

  return {
    id: camera.cameraId,
    name: camera.name ?? null,
  };
};

export default getCamera;
