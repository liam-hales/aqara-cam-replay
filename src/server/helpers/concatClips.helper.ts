import { spawn } from 'node:child_process';
import { toWebStream } from './streamFile.helper';

/**
 * Used to join multiple clips into a single MP4 stream using `ffmpeg`
 * under the hood. The clips are copied without re-encoding and the output
 * is a fragmented MP4 so it can be streamed before `ffmpeg` has finished.
 *
 * @param filePaths The absolute paths to the clips, in order
 * @param signal The abort signal used to stop `ffmpeg` if the request is cancelled
 * @returns The joined MP4 stream
 */
const concatClips = (filePaths: string[], signal: AbortSignal): ReadableStream<Uint8Array> => {
  const child = spawn('ffmpeg', [
    '-v', 'error',
    '-f', 'concat',
    '-safe', '0',
    '-protocol_whitelist', 'file,pipe',
    '-i', 'pipe:0',
    '-c', 'copy',
    '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
    '-f', 'mp4',
    'pipe:1',
  ]);

  // Build the `ffmpeg` concat list, escaping any single quotes in the paths, and write
  // it to `stdin`. The paths need the `file:` protocol otherwise `ffmpeg` resolves them
  // relative to the `pipe:` protocol of the list itself
  const list = filePaths
    .map((filePath) => `file 'file:${filePath.replaceAll('\'', '\'\\\'\'')}'`)
    .join('\n');

  child.stdin.end(list);

  let output = '';

  child.stderr.on('data', (data: Buffer) => {
    output += data.toString();
  });

  child.on('error', (error) => {
    console.error('concatClips() -> ', error);
  });

  child.on('close', (code) => {
    if (code !== 0 && signal.aborted === false) {
      console.error(`concatClips() -> ffmpeg exited with code ${code ?? 'null'} -> ${output.trim()}`);
    }
  });

  // Kill `ffmpeg` if the request is cancelled, for
  // example if the user cancels the download
  signal.addEventListener('abort', () => {
    child.kill('SIGKILL');
  });

  return toWebStream(child.stdout);
};

export default concatClips;
