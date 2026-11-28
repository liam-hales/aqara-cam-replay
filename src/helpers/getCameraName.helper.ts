import { Camera } from '../types';

/**
 * Used to get the display name for a camera, falling back to
 * the end of the camera ID if a name has not been assigned
 *
 * @param camera The camera
 * @returns The camera display name
 */
const getCameraName = (camera?: Camera): string => {
  if (camera == null) {
    return 'Unknown camera';
  }

  const shortId = camera.id
    .split('.')
    .at(-1)
    ?.slice(0, 6);

  return camera.name ?? `Camera ${shortId ?? camera.id}`;
};

export default getCameraName;
