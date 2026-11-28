import { z } from 'zod';
import { speeds } from '../constants';

/**
 * The schema used to validate the playback
 * preferences read from the preferences cookie
 */
const preferencesSchema = z.object({
  speed: z
    .literal(speeds)
    .describe('The playback speed used when the page is loaded'),
  isMuted: z
    .boolean()
    .describe('Whether the audio is muted when the page is loaded'),
});

export default preferencesSchema;
