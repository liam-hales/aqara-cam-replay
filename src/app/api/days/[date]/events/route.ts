import { routeParamsSchema } from '../../../../../schemas';
import { getEvents } from '../../../../../server/services';
import { errorResponse } from '../../../../../server/helpers';
import { DayRouteContext } from '../../../types';

/**
 * The schemas used to validate the
 * day params and the query params
 */
const paramsSchema = routeParamsSchema.pick({
  date: true,
});

const querySchema = routeParamsSchema
  .pick({
    cameraId: true,
  })
  .partial();

/**
 * Used to get the events recorded on a single day by every
 * camera, or a single camera using the `cameraId` query param
 *
 * @param request The request
 * @param context The route context
 * @returns The events response
 */
export const GET = async (request: Request, context: DayRouteContext): Promise<Response> => {
  const params = paramsSchema.safeParse(await context.params);

  if (params.success === false) {
    return errorResponse('Invalid date, expected the YYYY-MM-DD format', 400);
  }

  const { searchParams } = new URL(request.url);
  const query = querySchema.safeParse({
    cameraId: searchParams.get('cameraId') ?? undefined,
  });

  if (query.success === false) {
    return errorResponse('Invalid camera', 400);
  }

  return Response.json(await getEvents({
    date: params.data.date,
    cameraId: query.data.cameraId,
  }));
};
