import html from './docs.html';

/**
 * Used to serve the Swagger UI page
 * used to view and try out the API
 *
 * _Note — The page is defined in `docs.html`, which is imported
 * as a string using the Turbopack rules in `next.config.ts`_
 *
 * @returns The Swagger UI page response
 */
export const GET = async (): Promise<Response> => {
  const headers = new Headers();
  headers.set('Content-Type', 'text/html; charset=utf-8');

  return new Response(html, {
    status: 200,
    headers: headers,
  });
};
