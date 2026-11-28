import { z } from 'zod';

/**
 * Used to convert a Zod schema into a JSON schema that can be used in the
 * OpenAPI document, so the API docs are generated from the same schemas the
 * API route handlers use to validate the params and request bodies
 *
 * _Note — The `$schema` keyword is removed as the OpenAPI document already
 * defines the JSON schema dialect for every schema it contains_
 *
 * @param schema The Zod schema
 * @param io Whether to describe the input the schema accepts or the output it returns, defaults to `output`
 * @returns The JSON schema
 * @example
 *
 * toJsonSchema(z.string().max(64)); // { type: 'string', maxLength: 64 }
 */
const toJsonSchema = (schema: z.ZodType, io: 'input' | 'output' = 'output'): z.core.JSONSchema.BaseSchema => {
  const jsonSchema = z.toJSONSchema(schema, {
    target: 'draft-2020-12',
    io: io,
  });

  delete jsonSchema.$schema;
  return jsonSchema;
};

export default toJsonSchema;
