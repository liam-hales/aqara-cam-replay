import { z } from 'zod';

/**
 * The schema used to validate the options
 * passed to the `renameCamera` service
 */
const renameCameraSchema = z.object({
  cameraId: z
    .string()
    .min(1)
    .max(128)
    .describe('The camera directory name, for example "lumi3.a2bec7bc9f18b672"'),
  name: z
    .string()
    .trim()
    .max(64)
    .describe('The new camera name, an empty string removes the name'),
});

export default renameCameraSchema;
