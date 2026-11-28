import { z } from 'zod';
import { intervals } from '../constants';

/**
 * The schema used to validate the options
 * passed to the `updateSettings` service
 */
const settingsSchema = z.object({
  scanInterval: z
    .literal(intervals)
    .describe('The number of minutes between each footage scan'),
  thumbnailInterval: z
    .literal(intervals)
    .describe('The number of minutes between each thumbnail batch'),
  isThumbnailsEnabled: z
    .boolean()
    .describe('Whether clip thumbnails are generated'),
});

export default settingsSchema;
