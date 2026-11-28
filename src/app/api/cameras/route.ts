import { getCameras } from '../../../server/services';

/**
 * Used to get all of the cameras that
 * have been found in the footage directory
 *
 * @returns The cameras response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getCameras());
};
