import { CollectionName } from '../../types';

/**
 * Describes the options for
 * the `dbFind` helper
 *
 * - Generic type `E` for the entity
 */
export interface FindOptions<E extends object> {
  readonly collectionName: CollectionName;
  readonly query?: LokiQuery<E & LokiObj>;
  readonly sort?: SortOptions<E>;
  readonly limit?: number;
}

/**
 * Describes the sort options
 * for the `dbFind` helper
 *
 * - Generic type `E` for the entity
 */
export interface SortOptions<E extends object> {
  readonly by: keyof E;
  readonly order?: 'asc' | 'desc';
}

/**
 * Describes the options for
 * the `dbInsert` helper
 *
 * - Generic type `E` for the entity
 */
export interface InsertOptions<E extends object> {
  readonly collectionName: CollectionName;
  readonly payload: E | E[];
}

/**
 * Describes the options for
 * the `dbUpdate` helper
 *
 * - Generic type `E` for the entity
 */
export interface UpdateOptions<E extends object> {
  readonly collectionName: CollectionName;
  readonly query: LokiQuery<E & LokiObj>;
  readonly update: (entity: E & LokiObj) => void;
}

/**
 * Describes the options for
 * the `dbRemove` helper
 *
 * - Generic type `E` for the entity
 */
export interface RemoveOptions<E extends object> {
  readonly collectionName: CollectionName;
  readonly query: LokiQuery<E & LokiObj>;
}
