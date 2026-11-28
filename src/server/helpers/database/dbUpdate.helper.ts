import { getDatabase } from '../../database';
import { UpdateOptions } from './types';

/**
 * Used to update the database records that match
 * a query in a specified database collection
 *
 * - Generic type `E` for the entity
 *
 * @param options The update options
 */
const dbUpdate = async <E extends object>(options: UpdateOptions<E>): Promise<void> => {
  const { collectionName, query, update } = options;

  // Make sure the database is ready before
  // attempting to update any records
  const { client, ready } = getDatabase();
  await ready;

  // Get the database collection and update
  // each record that matches the query
  client
    .getCollection<E>(collectionName)
    .findAndUpdate(query, update);
};

export default dbUpdate;
