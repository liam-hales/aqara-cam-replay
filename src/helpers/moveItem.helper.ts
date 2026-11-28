/**
 * Used to move an item in an array from one index to
 * another, returning a new array rather than changing it
 *
 * - Generic type `T` for the array items
 *
 * @param items The array of items
 * @param from The index of the item to move
 * @param to The index to move the item to
 * @returns The array with the item moved
 */
const moveItem = <T>(items: readonly T[], from: number, to: number): T[] => {
  const result = items.filter((_, index) => index !== from);
  result.splice(to, 0, items[from]);

  return result;
};

export default moveItem;
