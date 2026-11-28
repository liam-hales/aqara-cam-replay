import { getDatabase } from '../../database';
import { InsertOptions } from './types';

/**
 * Used to insert one or more records into
 * a specified database collection
 *
 * - Generic type `E` for the entity
 *
 * @param options The insert options
 */
const dbInsert = async <E extends object>(options: InsertOptions<E>): Promise<void> => {
  const { collectionName, payload } = options;

  // Make sure the database is ready before
  // attempting to insert a record
  const { client, ready } = getDatabase();
  await ready;

  // Get the database collection and insert
  // the record(s) into the database
  client
    .getCollection<E>(collectionName)
    .insert(payload);
};

export default dbInsert;
