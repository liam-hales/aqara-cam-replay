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
 * @param path The API path, for example `/days/20260830`
 * @param init The optional request options
 * @returns The response data
 */
const fetchApi = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    cache: 'no-store',
    ...init,
  });

  if (response.ok === false) {
    const body = await response
      .json()
      .catch(() => undefined) as { error?: string; } | undefined;

    throw new Error(body?.error ?? `Request to "${path}" failed with status ${response.status}`);
  }

  return await response.json() as T;
};

export default fetchApi;
