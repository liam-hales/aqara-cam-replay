import { z } from 'zod';

/**
 * The schema used to validate the options
 * passed to the `reorderCameras` service
 */
const reorderCamerasSchema = z.object({
  cameraIds: z
    .array(z.string().min(1).max(128))
    .min(1)
    .max(256)
    .refine((cameraIds) => new Set(cameraIds).size === cameraIds.length, 'The camera IDs must be unique')
    .describe('The camera directory names in the order the cameras should be listed in'),
});

export default reorderCamerasSchema;
