import { getDays } from '../../../server/services';

/**
 * Used to get every day that has footage, including the
 * number of events recorded on each day by every camera
 *
 * @returns The days response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getDays());
};
