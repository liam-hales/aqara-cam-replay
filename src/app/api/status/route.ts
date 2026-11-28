import { getStatus } from '../../../server/services';

/**
 * Used to get the status of the footage indexing
 *
 * @returns The index status response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getStatus());
};
