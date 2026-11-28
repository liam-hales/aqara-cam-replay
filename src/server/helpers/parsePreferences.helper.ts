import { Preferences } from '../../types';
import { preferencesSchema } from '../../schemas';
import { defaultPreferences } from '../../constants';

/**
 * Used to parse the playback preferences saved in the preferences
 * cookie, any preference that is missing or invalid uses its default
 *
 * @param value The preferences cookie value
 * @returns The playback preferences
 */
const parsePreferences = (value?: string): Preferences => {
  if (value == null) {
    return defaultPreferences;
  }

  try {
    const result = preferencesSchema
      .partial()
      .safeParse(JSON.parse(decodeURIComponent(value)));

    if (result.success === false) {
      return defaultPreferences;
    }

    return {
      speed: result.data.speed ?? defaultPreferences.speed,
      isMuted: result.data.isMuted ?? defaultPreferences.isMuted,
    };
  }
  catch {
    return defaultPreferences;
  }
};

export default parsePreferences;
