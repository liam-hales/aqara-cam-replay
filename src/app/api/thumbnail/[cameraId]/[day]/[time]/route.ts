import { clipParamsSchema } from '../../../../../../schemas';
import { errorResponse, isNotFoundError, resolveThumbnailPath, streamFile } from '../../../../../../server/helpers';
import { ClipRouteContext } from '../../../../types';

/**
 * Used to serve the thumbnail
 * image for a single clip
 *
 * @param request The request
 * @param context The route context
 * @returns The thumbnail image response
 */
export const GET = async (request: Request, context: ClipRouteContext): Promise<Response> => {
  const result = clipParamsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid clip', 400);
  }

  try {
    return await streamFile({
      request: request,
      filePath: resolveThumbnailPath(result.data),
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
