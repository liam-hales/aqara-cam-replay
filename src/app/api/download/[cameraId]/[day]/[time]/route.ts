import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { clipParamsSchema } from '../../../../../../schemas';
import { concatClips, dbFindOne, errorResponse, isNotFoundError, resolveClipPath, streamFile } from '../../../../../../server/helpers';
import { getDay } from '../../../../../../server/services';
import { CameraEntity } from '../../../../../../server/types';
import { formatDay, formatTime, getCameraName } from '../../../../../../helpers';
import { ClipRouteContext } from '../../../../types';

/**
 * Used to download the event that contains a given clip as a single MP4 file,
 * multi-clip events are joined together into a temporary file using `ffmpeg`
 * first, so the size of the download is known before it starts
 *
 * @param request The request
 * @param context The route context
 * @returns The event video download response
 */
export const GET = async (request: Request, context: ClipRouteContext): Promise<Response> => {
  const result = clipParamsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid clip', 400);
  }

  const { cameraId, day, time } = result.data;
  const { cameras } = await getDay(day);

  // Find the event that contains the
  // clip for the requested camera
  const event = cameras
    .find((camera) => camera.cameraId === cameraId)
    ?.events
    .find(({ clips }) => clips.some((clip) => clip.time === time));

  if (event == null) {
    return errorResponse('Event not found', 404);
  }

  const camera = await dbFindOne<CameraEntity>({
    collectionName: 'cameras',
    query: {
      cameraId: cameraId,
    },
  });

  // Build the file name from the camera name and event start
  // time, removing any characters that are not file name safe
  const date = formatDay(day, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const fileName = [
    getCameraName({
      id: cameraId,
      name: camera?.name,
    }),
    date.split('/').reverse().join('-'),
    formatTime(event.start).replaceAll(':', '-'),
  ]
    .join(' ')
    .replace(/[^\w .-]/g, '')
    .concat('.mp4');

  const filePaths = event.clips.map((clip) => {
    return resolveClipPath({
      cameraId: cameraId,
      day: day,
      time: clip.time,
    });
  });

  try {
    // If the event only has one clip then
    // stream the file straight from the NAS
    if (filePaths.length === 1) {
      return await streamFile({
        request: request,
        filePath: filePaths[0],
        contentType: 'video/mp4',
        fileName: fileName,
      });
    }
  }
  catch (error) {
    if (isNotFoundError(error) === true) {
      return errorResponse('Clip not found', 404);
    }

    throw error;
  }

  const outputPath = path.join(tmpdir(), `aqara-cam-replay-${randomUUID()}.mp4`);

  try {
    const isJoined = await concatClips({
      filePaths: filePaths,
      outputPath: outputPath,
      signal: request.signal,
    })
      .then(() => true)
      .catch(() => false);

    if (isJoined === false) {
      return errorResponse('Failed to join clips', 500);
    }

    return await streamFile({
      request: request,
      filePath: outputPath,
      contentType: 'video/mp4',
      fileName: fileName,
    });
  }
  finally {
    // The joined file is already open by the time `streamFile` returns, so it can
    // be removed straight away and the disk space is freed once the download ends
    await rm(outputPath, {
      force: true,
    });
  }
};
