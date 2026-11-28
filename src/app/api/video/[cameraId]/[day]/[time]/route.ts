import { clipParamsSchema } from '../../../../../../schemas';
import { errorResponse, isNotFoundError, resolveClipPath, streamFile } from '../../../../../../server/helpers';
import { ClipRouteContext } from '../../../../types';

/**
 * Used to stream a clip video file from the NAS
 * with support for HTTP range requests
 *
 * @param request The request
 * @param context The route context
 * @returns The clip video response
 */
export const GET = async (request: Request, context: ClipRouteContext): Promise<Response> => {
  const result = clipParamsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid clip', 400);
  }

  try {
    return await streamFile({
      request: request,
      filePath: resolveClipPath(result.data),
      contentType: 'video/mp4',
    });
  }
  catch (error) {
    if (isNotFoundError(error) === true) {
      return errorResponse('Clip not found', 404);
    }

    throw error;
  }
};
