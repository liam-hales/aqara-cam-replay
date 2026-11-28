import { clipParamsSchema } from '../../../../schemas';
import { getDay } from '../../../../server/services';
import { errorResponse } from '../../../../server/helpers';
import { DayRouteContext } from '../../types';

/**
 * The schema used to validate the day params
 */
const paramsSchema = clipParamsSchema.pick({
  day: true,
});

/**
 * Used to get the events recorded by
 * every camera on a single day
 *
 * @param _request The request
 * @param context The route context
 * @returns The day data response
 */
export const GET = async (_request: Request, context: DayRouteContext): Promise<Response> => {
  const result = paramsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid day, expected the YYYYMMDD format', 400);
  }

  return Response.json(await getDay(result.data.day));
};
