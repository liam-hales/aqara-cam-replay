import { getStatus } from '../../../server/services';

/**
 * Used to get the status of the footage scan and thumbnail jobs
 *
 * @returns The job status response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getStatus());
};
