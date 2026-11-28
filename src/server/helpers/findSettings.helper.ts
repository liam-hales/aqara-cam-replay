import { SettingsEntity } from '../types';
import { Settings } from '../../types';
import { defaultSettings } from '../../constants';
import dbFindOne from './database/dbFindOne.helper';

/**
 * Used to find the app settings, any setting
 * that has not been saved uses its default value
 *
 * @returns The app settings
 */
const findSettings = async (): Promise<Settings> => {
  const entity = await dbFindOne<SettingsEntity>({
    collectionName: 'settings',
  });

  return {
    scanInterval: entity?.scanInterval ?? defaultSettings.scanInterval,
    thumbnailInterval: entity?.thumbnailInterval ?? defaultSettings.thumbnailInterval,
    isThumbnailsEnabled: entity?.isThumbnailsEnabled ?? defaultSettings.isThumbnailsEnabled,
  };
};

export default findSettings;
