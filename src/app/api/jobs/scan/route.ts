import { scanNow } from '../../../../server/services';

/**
 * Used to scan the footage straight away rather than waiting
 * for the next tick, the scan runs in the background
 *
 * @returns The index status response
 */
export const POST = async (): Promise<Response> => {
  return Response.json(await scanNow());
};
