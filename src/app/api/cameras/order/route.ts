import { reorderCamerasSchema } from '../../../../schemas';
import { reorderCameras } from '../../../../server/services';
import { errorResponse } from '../../../../server/helpers';
import { parseJson } from '../../../../helpers';

/**
 * Used to change the order the cameras are listed in, which is
 * also the order of the timeline lanes, any cameras that are not
 * given are put after the given cameras
 *
 * @param request The request
 * @returns The cameras in their new order response
 */
export const PUT = async (request: Request): Promise<Response> => {
  // Parse the request body, falling back to `undefined`
  // if it is not valid JSON so it fails validation
  const body = reorderCamerasSchema.safeParse(await parseJson(request));

  if (body.success === false) {
    return errorResponse('Invalid order, expected "cameraIds" to be an array of unique camera IDs', 400);
  }

  const cameras = await reorderCameras(body.data);

  if (cameras == null) {
    return errorResponse('Camera not found', 404);
  }

  return Response.json(cameras);
};
