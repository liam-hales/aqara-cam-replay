import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { routeParamsSchema } from '../../../../../../../schemas';
import {
  concatClips,
  dayToDate,
  dbFind,
  dbFindOne,
  errorResponse,
  groupClips,
  isNotFoundError,
  resolveClipPath,
  streamFile,
  toClipLocation,
} from '../../../../../../../server/helpers';
import { CameraEntity, ClipEntity } from '../../../../../../../server/types';
import { formatTime, getCameraName } from '../../../../../../../helpers';
import { EventRouteContext } from '../../../../../types';

/**
 * The schema used to validate the event params
 */
const paramsSchema = routeParamsSchema.pick({
  cameraId: true,
  eventId: true,
});

/**
 * Used to download an event as a single MP4 file, multi-clip events
 * are joined together into a temporary file using `ffmpeg` first, so
 * the size of the download is known before it starts.
 *
 * The event is found using the clip the event ID points to, so the ID
 * of any clip in the event can be used to download the whole event
 *
 * @param request The request
 * @param context The route context
 * @returns The event video download response
 */
export const GET = async (request: Request, context: EventRouteContext): Promise<Response> => {
  const result = paramsSchema.safeParse(await context.params);

  if (result.success === false) {
    return errorResponse('Invalid event', 400);
  }

  const { cameraId, day, time } = toClipLocation(result.data.cameraId, result.data.eventId);

  const clips = await dbFind<ClipEntity>({
    collectionName: 'clips',
    query: {
      cameraId: cameraId,
      day: day,
    },
  });

  // Find the event that contains the clip
  // the event ID points to
  const event = groupClips(clips).find((group) => group.clips.some((clip) => clip.time === time));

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
  const fileName = [
    getCameraName({
      id: cameraId,
      name: camera?.name ?? null,
    }),
    dayToDate(day),
    formatTime(event.start).replaceAll(':', '-'),
  ]
    .join(' ')
    .replace(/[^\w .-]/g, '')
    .concat('.mp4');

  const filePaths = event.clips.map((clip) => resolveClipPath(clip));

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
    try {
      await concatClips({
        filePaths: filePaths,
        outputPath: outputPath,
        signal: request.signal,
      });
    }
    catch {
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
