/**
 * Used to check if an error was thrown
 * because a file or directory does not exist
 *
 * @param error The error to check
 * @returns Whether the error is a not found error
 */
const isNotFoundError = (error: unknown): boolean => {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
};

export default isNotFoundError;
