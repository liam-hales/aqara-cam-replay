import { dbUpdate } from '../helpers';
import { getDatabase } from '../database';
import { CameraEntity } from '../types';
import { Camera } from '../../types';
import { renameCameraSchema } from '../../schemas';
import getCamera from './getCamera.service';

/**
 * Describes the options for
 * the `renameCamera` service
 */
interface RenameCameraOptions {
  readonly cameraId: string;
  readonly name: string;
}

/**
 * Used to assign a name to a camera,
 * an empty name will remove the name
 *
 * @param options The rename camera options
 * @returns The updated camera or `undefined` if not found
 */
const renameCamera = async (options: RenameCameraOptions): Promise<Camera | undefined> => {
  const { cameraId, name } = renameCameraSchema.parse(options);

  if (await getCamera(cameraId) == null) {
    return undefined;
  }

  await dbUpdate<CameraEntity>({
    collectionName: 'cameras',
    query: {
      cameraId: cameraId,
    },
    update: (entity) => {
      entity.name = (name.length > 0) ? name : undefined;
    },
  });

  // Save the database straight away rather than waiting
  // for the autosave so the name is not lost on restart
  getDatabase().client.saveDatabase();

  return await getCamera(cameraId);
};

export default renameCamera;
