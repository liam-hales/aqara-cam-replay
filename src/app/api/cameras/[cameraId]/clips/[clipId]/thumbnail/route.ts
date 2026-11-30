import { routeParamsSchema } from '../../../../../../../schemas';
import { errorResponse, isNotFoundError, resolveThumbnailPath, streamFile, toClipLocation } from '../../../../../../../server/helpers';
import { ClipRouteContext } from '../../../../../types';

/**
 * The schema used to validate the clip params
 */
const paramsSchema = routeParamsSchema.pick({
  cameraId: true,
  clipId: true,
});

/**
 * Used to serve the thumbnail
 * image for a single clip
 *
 * @param request The request
 * @param context The route context
 * @returns The thumbnail image response
 */
export const GET = async (request: Request, context: ClipRouteContext): Promise<Response> => {
  const result = paramsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid clip', 400);
  }

  const { cameraId, clipId } = result.data;

  try {
    return await streamFile({
      request: request,
      filePath: resolveThumbnailPath(toClipLocation(cameraId, clipId)),
      contentType: 'image/jpeg',
    });
  }
  catch (error) {
    if (isNotFoundError(error) === true) {
      return errorResponse('Thumbnail not found', 404);
    }

    throw error;
  }
};
