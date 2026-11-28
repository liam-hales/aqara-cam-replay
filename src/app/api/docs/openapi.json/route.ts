import { openApiDocument } from '../../../../server/openApi';

/**
 * Used to get the OpenAPI document which describes every
 * API endpoint, used to render the Swagger UI API docs
 *
 * @returns The OpenAPI document response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(openApiDocument);
};
