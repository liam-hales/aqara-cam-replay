import { open, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';

/**
 * Describes the options for
 * the `streamFile` helper
 */
interface StreamFileOptions {
  readonly request: Request;
  readonly filePath: string;
  readonly contentType: string;
  readonly fileName?: string;
}

/**
 * Used to convert a Node.js readable
 * stream into a web readable stream
 *
 * @param stream The Node.js readable stream
 * @returns The web readable stream
 */
export const toWebStream = (stream: Readable): ReadableStream<Uint8Array> => {
  return Readable.toWeb(stream) as ReadableStream<Uint8Array>;
};

/**
 * Used to stream a file in the response with support for HTTP range
 * requests, which is required to seek within videos in the browser.
 *
 * The file is opened before the response is returned, so the caller
 * can delete the file straight away and it can still be streamed
 *
 * @param options The stream file options
 * @returns The file response
 */
const streamFile = async (options: StreamFileOptions): Promise<Response> => {
  const { request, filePath, contentType, fileName } = options;

  // The size is read from the path rather than the open file, as when running
  // in Next.js the open file can report a size of `0` on newer Node.js versions
  const { size } = await stat(filePath);
  const file = await open(filePath);

  const headers = new Headers();
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Type', contentType);
  headers.set('Cache-Control', 'private, max-age=86400');

  // If a file name has been provided then set the
  // response to be downloaded as an attachment
  if (fileName != null) {
    headers.set('Content-Disposition', `attachment; filename="${fileName}"`);
  }

  const range = request.headers.get('range');

  // If there is no range header then
  // respond with the entire file
  if (range == null) {
    headers.set('Content-Length', `${size}`);
    return new Response(toWebStream(file.createReadStream()), {
      status: 200,
      headers: headers,
    });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const [, startValue = '', endValue = ''] = match ?? [];

  // A range such as `bytes=-500` requests the last 500 bytes of the
  // file, whereas `bytes=500-` requests everything from byte 500
  const start = (startValue === '')
    ? Math.max(size - Number(endValue), 0)
    : Number(startValue);

  const end = (startValue === '' || endValue === '')
    ? size - 1
    : Math.min(Number(endValue), size - 1);

  // If the range is invalid then respond with
  // a `416` range not satisfiable status
  if (match == null || (startValue === '' && endValue === '') || start > end || start >= size) {
    await file.close();

    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, {
      status: 416,
      headers: headers,
    });
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', `${end - start + 1}`);

  const stream = file.createReadStream({
    start: start,
    end: end,
  });

  return new Response(toWebStream(stream), {
    status: 206,
    headers: headers,
  });
};

export default streamFile;
