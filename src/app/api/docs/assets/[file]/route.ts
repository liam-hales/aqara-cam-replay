import path from 'node:path';
import { errorResponse, isNotFoundError, streamFile } from '../../../../../server/helpers';
import { DocsAssetRouteContext } from '../../../types';

/**
 * Describes a Swagger UI file
 * served for the API docs
 */
interface DocsAsset {
  readonly filePath: string;
  readonly contentType: string;
}

/**
 * The Swagger UI files used to render the API docs, served from the
 * `swagger-ui-dist` package so the docs work without an internet connection
 *
 * _Note — The file paths are static so Next.js includes the
 * files in the standalone server used for the Docker image_
 */
const assets = new Map<string, DocsAsset>([
  [
    'swagger-ui.css',
    {
      filePath: path.join(process.cwd(), 'node_modules/swagger-ui-dist/swagger-ui.css'),
      contentType: 'text/css; charset=utf-8',
    },
  ],
  [
    'swagger-ui-bundle.js',
    {
      filePath: path.join(process.cwd(), 'node_modules/swagger-ui-dist/swagger-ui-bundle.js'),
      contentType: 'text/javascript; charset=utf-8',
    },
  ],
]);

/**
 * Used to serve the Swagger UI
 * files used by the API docs
 *
 * @param request The request
 * @param context The route context
 * @returns The Swagger UI file response
 */
export const GET = async (request: Request, context: DocsAssetRouteContext): Promise<Response> => {
  const { file } = await context.params;
  const asset = assets.get(file);

  if (asset == null) {
    return errorResponse('File not found', 404);
  }

  try {
    return await streamFile({
      request: request,
      filePath: asset.filePath,
      contentType: asset.contentType,
    });
  }
  catch (error) {
    if (isNotFoundError(error) === true) {
      return errorResponse('File not found', 404);
    }

    throw error;
  }
};
