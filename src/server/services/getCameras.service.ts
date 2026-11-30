import { findCameras } from '../helpers';
import { Camera } from '../../types';

/**
 * Used to get all of the cameras that
 * have been found in the footage directory
 *
 * @returns The cameras in the order they have been arranged in
 */
const getCameras = async (): Promise<Camera[]> => {
  const cameras = await findCameras();

  return cameras.map((camera) => {
    return {
      id: camera.cameraId,
      name: camera.name ?? null,
    };
  });
};

export default getCameras;
