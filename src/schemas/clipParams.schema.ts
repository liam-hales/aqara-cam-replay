import { z } from 'zod';

/**
 * The schema used to validate the params which identify
 * a single clip, used by the API route handlers
 */
const clipParamsSchema = z.object({
  cameraId: z
    .string()
    .regex(/^[\w-][\w.-]*$/)
    .max(128)
    .describe('The camera directory name, for example "lumi3.a2bec7bc9f18b672"'),
  day: z
    .string()
    .regex(/^\d{8}$/)
    .describe('The day directory name, for example "20260830"'),
  time: z
    .string()
    .regex(/^\d{6}$/)
    .describe('The clip file name without the extension, for example "235712"'),
});

export default clipParamsSchema;
