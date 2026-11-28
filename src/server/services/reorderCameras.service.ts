import { dbUpdate, findCameras } from '../helpers';
import { getDatabase } from '../database';
import { CameraEntity } from '../types';
import { Camera } from '../../types';
import { reorderCamerasSchema } from '../../schemas';
import getCameras from './getCameras.service';

/**
 * Describes the options for
 * the `reorderCameras` service
 */
interface ReorderCamerasOptions {
  readonly cameraIds: string[];
}

/**
 * Used to change the order the cameras are listed in, which is also the
 * order of the timeline lanes. Any cameras that are not given are put after
 * the given cameras and keep their current order.
 *
 * @param options The reorder cameras options
 * @returns The cameras in their new order or `undefined` if a camera was not found
 */
const reorderCameras = async (options: ReorderCamerasOptions): Promise<Camera[] | undefined> => {
  const { cameraIds } = reorderCamerasSchema.parse(options);

  const cameras = await findCameras();
  const existingIds = cameras.map((camera) => camera.cameraId);

  if (cameraIds.some((cameraId) => existingIds.includes(cameraId) === false)) {
    return undefined;
  }

  const orderedIds = [
    ...cameraIds,
    ...existingIds.filter((cameraId) => cameraIds.includes(cameraId) === false),
  ];

  // Store the position of every camera so the
  // order is complete and no two cameras share one
  for (const [index, cameraId] of orderedIds.entries()) {
    await dbUpdate<CameraEntity>({
      collectionName: 'cameras',
      query: {
        cameraId: cameraId,
      },
      update: (entity) => {
        entity.order = index;
      },
    });
  }

  // Save the database straight away rather than waiting
  // for the autosave so the order is not lost on restart
  getDatabase().client.saveDatabase();

  return await getCameras();
};

export default reorderCameras;
