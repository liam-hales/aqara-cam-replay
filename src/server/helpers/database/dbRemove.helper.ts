import { getDatabase } from '../../database';
import { RemoveOptions } from './types';

/**
 * Used to remove the database records that match
 * a query in a specified database collection
 *
 * - Generic type `E` for the entity
 *
 * @param options The remove options
 */
const dbRemove = async <E extends object>(options: RemoveOptions<E>): Promise<void> => {
  const { collectionName, query } = options;

  // Make sure the database is ready before
  // attempting to remove any records
  const { client, ready } = getDatabase();
  await ready;

  // Get the database collection and remove
  // each record that matches the query
  client
    .getCollection<E>(collectionName)
    .findAndRemove(query);
};

export default dbRemove;
