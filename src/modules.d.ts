/**
 * Describes HTML files, which are imported as a
 * string using the Turbopack rules in `next.config.ts`
 */
declare module '*.html' {
  const html: string;
  export default html;
}
