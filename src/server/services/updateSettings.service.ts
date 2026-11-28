import { dbFindOne, dbInsert, dbUpdate, findSettings } from '../helpers';
import { getDatabase } from '../database';
import { scheduleCronJobs, thumbnailCron } from '../cron';
import { SettingsEntity } from '../types';
import { Settings } from '../../types';
import { settingsSchema } from '../../schemas';

/**
 * Describes the options for the `updateSettings`
 * service, only the given settings are changed
 */
type UpdateSettingsOptions = Partial<Settings>;

/**
 * Used to update one or more of the app settings, the cron jobs
 * are rescheduled straight away so a restart is not needed
 *
 * @param options The update settings options
 * @returns The updated app settings
 */
const updateSettings = async (options: UpdateSettingsOptions): Promise<Settings> => {
  const update = settingsSchema.partial().parse(options);
  const previous = await findSettings();

  const settings: Settings = {
    scanInterval: update.scanInterval ?? previous.scanInterval,
    thumbnailInterval: update.thumbnailInterval ?? previous.thumbnailInterval,
    isThumbnailsEnabled: update.isThumbnailsEnabled ?? previous.isThumbnailsEnabled,
  };

  const entity = await dbFindOne<SettingsEntity>({
    collectionName: 'settings',
  });

  // The settings record is only created the first time
  // a setting is changed, after that it is updated
  if (entity == null) {
    await dbInsert<SettingsEntity>({
      collectionName: 'settings',
      payload: {
        ...settings,
      },
    });
  }
  else {
    await dbUpdate<SettingsEntity>({
      collectionName: 'settings',
      query: {},
      update: (record) => {
        record.scanInterval = settings.scanInterval;
        record.thumbnailInterval = settings.thumbnailInterval;
        record.isThumbnailsEnabled = settings.isThumbnailsEnabled;
      },
    });
  }

  // Save the database straight away rather than waiting for
  // the autosave so the settings are not lost on restart
  getDatabase().client.saveDatabase();

  scheduleCronJobs(settings);

  // If thumbnails have just been turned back on then start generating
  // them straight away rather than waiting for the next tick
  if (previous.isThumbnailsEnabled === false && settings.isThumbnailsEnabled === true) {
    void thumbnailCron.fireOnTick();
  }

  return settings;
};

export default updateSettings;
