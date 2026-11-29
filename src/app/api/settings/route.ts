import { settingsSchema } from '../../../schemas';
import { getSettings, updateSettings } from '../../../server/services';
import { errorResponse } from '../../../server/helpers';
import { parseJson } from '../../../helpers';

/**
 * The schema used to validate the request body,
 * only the given settings are changed
 */
const bodySchema = settingsSchema.partial();

/**
 * Used to get the app settings
 *
 * @returns The app settings response
 */
export const GET = async (): Promise<Response> => {
  return Response.json(await getSettings());
};

/**
 * Used to update one or more of the app settings, the
 * cron jobs are rescheduled straight away
 *
 * @param request The request
 * @returns The updated app settings response
 */
export const PATCH = async (request: Request): Promise<Response> => {
  // Parse the request body, falling back to `undefined`
  // if it is not valid JSON so it fails validation
  const body = bodySchema.safeParse(await parseJson(request));

  if (body.success === false) {
    return errorResponse('Invalid settings, expected the intervals to be one of 1, 5, 15, 30 or 60 minutes', 400);
  }

  return Response.json(await updateSettings(body.data));
};
