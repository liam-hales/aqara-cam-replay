import { routeParamsSchema } from '../../../../schemas';
import { getDay } from '../../../../server/services';
import { errorResponse } from '../../../../server/helpers';
import { DayRouteContext } from '../../types';

/**
 * The schema used to validate the day params
 */
const paramsSchema = routeParamsSchema.pick({
  date: true,
});

/**
 * Used to get a single day that has footage, including the
 * number of events recorded on the day by every camera
 *
 * @param _request The request
 * @param context The route context
 * @returns The day response
 */
export const GET = async (_request: Request, context: DayRouteContext): Promise<Response> => {
  const result = paramsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid date, expected the YYYY-MM-DD format', 400);
  }

  const day = await getDay(result.data.date);

  if (day == null) {
    return errorResponse('Day not found', 404);
  }

  return Response.json(day);
};
