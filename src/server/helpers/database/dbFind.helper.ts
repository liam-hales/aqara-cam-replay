import { getDatabase } from '../../database';
import { FindOptions } from './types';

/**
 * Used to find database records in
 * a specified database collection
 *
 * - Generic type `E` for the entity
 *
 * @param options The find options
 * @returns The found entity records
 */
const dbFind = async <E extends object>(options: FindOptions<E>): Promise<E[]> => {
  const { collectionName, query, sort, limit } = options;

  // Make sure the database is ready
  // before attempting to find records
  const { client, ready } = getDatabase();
  await ready;

  // Get the database collection
  // and apply the query
  const builder = client
    .getCollection<E>(collectionName)
    .chain()
    .find(query);

  // If the `sort` option has been set
  // then apply it to the database query
  if (sort != null) {
    const { by, order = 'asc' } = sort;

    builder.simplesort(by, {
      desc: (order === 'desc'),
    });
  }

  // If the `limit` option has been set then apply it to the database
  // query, `limit` returns a new result set rather than updating the
  // existing one so its result is used in place of the `builder`
  const results = (limit != null) ? builder.limit(limit) : builder;

  return results.data({
    removeMeta: true,
  });
};

export default dbFind;
