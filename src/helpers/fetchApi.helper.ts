import parseJson from './parseJson.helper';

/**
 * Used to call the app API and parse the JSON
 * response, throwing an error with the API error
 * message if the request was not successful.
 *
 * Only used in the browser, server components should
 * call the server services directly instead
 *
 * - Generic type `T` for the response data
 *
 * @param path The API path, for example `/days/2026-08-30/events`
 * @param init The optional request options
 * @returns The response data
 */
const fetchApi = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    cache: 'no-store',
    ...init,
  });

  if (response.ok === false) {
    // The error response may not be JSON so fall back
    // to a generic error message if it can't be parsed
    const body = await parseJson(response) as { error?: string; } | undefined;

    throw new Error(body?.error ?? `Request to "${path}" failed with status ${response.status}`);
  }

  return await response.json() as T;
};

export default fetchApi;
