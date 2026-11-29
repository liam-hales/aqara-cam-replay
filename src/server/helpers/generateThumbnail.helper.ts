import path from 'node:path';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolveClipPath, resolveThumbnailPath } from './resolvePaths.helper';
import { ClipEntity } from '../types';
import { thumbnailWidth } from '../../constants';

/**
 * Used to generate a thumbnail image for a clip by
 * grabbing a single frame using `ffmpeg` under the hood
 *
 * @param clip The clip to generate the thumbnail for
 */
const generateThumbnail = async (clip: ClipEntity): Promise<void> => {
  const inputPath = resolveClipPath(clip);
  const outputPath = resolveThumbnailPath(clip);

  await mkdir(path.dirname(outputPath), {
    recursive: true,
  });

  // Grab the frame 1 second in, or half way
  // through the clip if it is shorter than that
  const seekTime = Math.min(1, clip.duration / 2);

  // Convert to full range colour as the JPEG encoder in newer versions of
  // `ffmpeg` rejects limited range video frames, the `yuvj420p` format
  // makes sure the encoder is also opened as full range
  const filter = `scale=${thumbnailWidth}:-2:out_range=full,format=yuvj420p`;

  await new Promise<void>((resolve, reject) => {
    const child = spawn('ffmpeg', [
      '-v', 'error',
      '-y',
      '-ss', seekTime.toFixed(2),
      '-i', inputPath,
      '-frames:v', '1',
      '-vf', filter,
      '-q:v', '5',
      outputPath,
    ]);

    let output = '';

    child.stderr.on('data', (data: Buffer) => {
      output += data.toString();
    });

    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`ffmpeg exited with code ${code ?? 'null'} -> ${output.trim()}`));
    });
  });
};

export default generateThumbnail;
