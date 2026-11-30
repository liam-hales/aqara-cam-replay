import { z } from 'zod';

/**
 * The pattern used to validate the clip and event IDs, which
 * are the day directory name and clip file name joined
 */
const footageIdPattern = /^\d{8}-\d{6}$/;

/**
 * The schema used to validate the params used by the
 * API route handlers, each route picks the params it uses
 */
const routeParamsSchema = z.object({
  cameraId: z
    .string()
    .regex(/^[\w-][\w.-]*$/)
    .max(128)
    .describe('The camera directory name, for example "lumi3.a2bec7bc9f18b672"'),
  date: z
    .iso
    .date()
    .describe('The day the footage was recorded in the cameras\' local time, for example "2026-08-30"'),
  clipId: z
    .string()
    .regex(footageIdPattern)
    .describe('The clip ID, which is the day directory name and clip file name joined, for example "20260830-001255"'),
  eventId: z
    .string()
    .regex(footageIdPattern)
    .describe('The event ID, which is the ID of its first clip, for example "20260830-001255". The ID of any clip in the event can also be used'),
});

export default routeParamsSchema;
