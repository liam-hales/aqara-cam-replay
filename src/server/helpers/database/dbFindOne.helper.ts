import { FindOptions } from './types';
import dbFind from './dbFind.helper';

/**
 * Used to find a single database record
 * in a specified database collection
 *
 * - Generic type `E` for the entity
 *
 * @param options The find one options
 * @returns The found entity record
 */
const dbFindOne = async <E extends object>(options: Omit<FindOptions<E>, 'limit'>): Promise<E | undefined> => {
  // Find the entity using the `dbFind` helper and apply
  // the `limit` option so only one record is returned
  const entities = await dbFind<E>({
    ...options,
    limit: 1,
  });

  return entities.at(0);
};

export default dbFindOne;
