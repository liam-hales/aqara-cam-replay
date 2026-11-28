import { getDays } from '../../../server/services';

/**
 * Used to get a summary of every day that has footage,
 * including the total number of events across all cameras
 *
 * @returns The day summaries response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getDays());
};
