import DatabaseClient from 'lokijs';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { getDataDir } from './env';
import { CollectionName } from './types';

/**
 * Describes the database store which holds the database
 * client and a promise used to wait for it to be ready
 */
interface DatabaseStore {
  readonly client: DatabaseClient;
  readonly ready: Promise<void>;
}

/**
 * Defines the options used to create each database
 * collection, including the fields to index
 */
const collectionOptions: Record<CollectionName, Partial<CollectionOptions<Record<string, unknown>>>> = {
  cameras: {
    unique: ['cameraId'],
  },
  clips: {
    indices: ['cameraId', 'day'],
  },
  days: {
    indices: ['cameraId', 'day'],
  },
  settings: {},
};

/**
 * Used to store the database on `globalThis` so the same database client is used
 * across every Next.js bundle, such as `instrumentation.ts` and the route handlers
 *
 * _Note — Without this each bundle would create its own client
 * and they would overwrite each other's data on disk_
 */
const globalStore = globalThis as typeof globalThis & {
  database?: DatabaseStore;
};

/**
 * Used to create the database client and load
 * the database data from disk
 *
 * @returns The database store
 */
const createDatabase = (): DatabaseStore => {
  const dataDir = getDataDir();
  mkdirSync(dataDir, {
    recursive: true,
  });

  let resolveReady: () => void = () => undefined;

  // Used to `await` and make sure the database has finished
  // loading its data from disk and is ready to use
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve;
  });

  const client = new DatabaseClient(
    path.join(dataDir, 'aqara-cam-replay.db'),
    {
      autoload: true,
      autosave: true,
      autosaveInterval: 10000,
      // Called once the database has finished
      // loading data from disk
      autoloadCallback: () => {
        const entries = Object.entries(collectionOptions);
        const collections = client.listCollections();

        // Loop through the collection names and create
        // the collection if it does not exist
        for (const [name, options] of entries) {
          const exists = collections.some((collection) => collection.name === name);

          if (exists === false) {
            console.info(`Database: Creating "${name}" collection...`);
            client.addCollection(name, options);
          }
        }

        // Once the database has loaded its data and the collections have been
        // created, call the resolve function to mark the database as ready
        resolveReady();
        console.info('Database: Ready');
      },
    },
  );

  return {
    client: client,
    ready: ready,
  };
};

/**
 * Used to get the database store used to interact with the database and its
 * data, the database is created the first time this is called so it is not
 * loaded when the modules are imported during the build
 *
 * @returns The database store
 */
export const getDatabase = (): DatabaseStore => {
  globalStore.database ??= createDatabase();
  return globalStore.database;
};
