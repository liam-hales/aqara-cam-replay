import { generateThumbnailsNow } from '../../../../server/services';

/**
 * Used to generate the next batch of thumbnails straight away
 * rather than waiting for the next tick, a large batch runs
 * in the background
 *
 * @returns The index status response
 */
export const POST = async (): Promise<Response> => {
  return Response.json(await generateThumbnailsNow());
};
