/**
 * Used to parse the JSON body of a request or response,
 * falling back to `undefined` if it is not valid JSON
 *
 * @param body The request or response
 * @returns The parsed JSON, or `undefined` if it is not valid JSON
 */
const parseJson = async (body: Body): Promise<unknown> => {
  try {
    return await body.json();
  }
  catch {
    return undefined;
  }
};

export default parseJson;
