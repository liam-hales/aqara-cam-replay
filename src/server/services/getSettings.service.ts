import { findSettings } from '../helpers';
import { Settings } from '../../types';

/**
 * Used to get the app settings, any setting
 * that has not been saved uses its default value
 *
 * @returns The app settings
 */
const getSettings = async (): Promise<Settings> => {
  return await findSettings();
};

export default getSettings;
