/**
 * Used to create a JSON error response so every
 * API route returns errors in the same format
 *
 * @param message The error message
 * @param status The HTTP status code
 * @returns The error response
 */
const errorResponse = (message: string, status: number): Response => {
  return Response.json({
    error: message,
  }, {
    status: status,
  });
};

export default errorResponse;
