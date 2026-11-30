import { renameCameraSchema, routeParamsSchema } from '../../../../schemas';
import { getCamera, renameCamera } from '../../../../server/services';
import { errorResponse } from '../../../../server/helpers';
import { parseJson } from '../../../../helpers';
import { CameraRouteContext } from '../../types';

/**
 * The schemas used to validate the
 * camera params and request body
 */
const paramsSchema = routeParamsSchema.pick({
  cameraId: true,
});

const bodySchema = renameCameraSchema.pick({
  name: true,
});

/**
 * Used to get a single camera
 *
 * @param _request The request
 * @param context The route context
 * @returns The camera response
 */
export const GET = async (_request: Request, context: CameraRouteContext): Promise<Response> => {
  const result = paramsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid camera', 400);
  }

  const camera = await getCamera(result.data.cameraId);

  if (camera == null) {
    return errorResponse('Camera not found', 404);
  }

  return Response.json(camera);
};

/**
 * Used to assign a name to a camera,
 * an empty name will remove the name
 *
 * @param request The request
 * @param context The route context
 * @returns The updated camera response
 */
export const PATCH = async (request: Request, context: CameraRouteContext): Promise<Response> => {
  const params = paramsSchema.safeParse(await context.params);

  if (params.success === false) {
    return errorResponse('Invalid camera', 400);
  }

  // Parse the request body, falling back to `undefined`
  // if it is not valid JSON so it fails validation
  const body = bodySchema.safeParse(await parseJson(request));

  if (body.success === false) {
    return errorResponse('Invalid name, expected a string of up to 64 characters', 400);
  }

  const camera = await renameCamera({
    cameraId: params.data.cameraId,
    name: body.data.name,
  });

  if (camera == null) {
    return errorResponse('Camera not found', 404);
  }

  return Response.json(camera);
};
