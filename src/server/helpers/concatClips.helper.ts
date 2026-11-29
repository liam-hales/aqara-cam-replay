import { spawn } from 'node:child_process';

/**
 * Describes the options for
 * the `concatClips` helper
 */
interface ConcatClipsOptions {
  readonly filePaths: string[];
  readonly outputPath: string;
  readonly signal: AbortSignal;
}

/**
 * Used to join multiple clips into a single MP4 file using `ffmpeg` under
 * the hood. The clips are copied without re-encoding, so the joined file
 * is the same quality as the clips and only takes a moment to write
 *
 * @param options The concat clips options
 * @returns A promise that resolves once the joined file has been written
 */
const concatClips = (options: ConcatClipsOptions): Promise<void> => {
  const { filePaths, outputPath, signal } = options;

  return new Promise((resolve, reject) => {
    // The `signal` kills `ffmpeg` if the request is
    // cancelled, for example if the user cancels the download
    const child = spawn('ffmpeg', [
      '-v', 'error',
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-protocol_whitelist', 'file,pipe',
      '-i', 'pipe:0',
      '-c', 'copy',
      '-movflags', '+faststart',
      outputPath,
    ], {
      signal: signal,
      killSignal: 'SIGKILL',
    });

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
      if (signal.aborted === false) {
        console.error('concatClips() -> ', error);
      }

      reject(error);
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      const error = new Error(`ffmpeg exited with code ${code ?? 'null'} -> ${output.trim()}`);

      if (signal.aborted === false) {
        console.error('concatClips() -> ', error);
      }

      reject(error);
    });
  });
};

export default concatClips;
