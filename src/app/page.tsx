import { ReactElement } from 'react';
import { cookies } from 'next/headers';
import { App } from '../components';
import { PlayerProvider } from '../providers';
import { getCameras, getDay, getDays, getStatus } from '../server/services';
import { parseTime } from '../helpers';
import { timelineHeightCookie } from '../constants';

/**
 * The `AppPage` component props
 */
interface Props {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * The app page for the app, used to load the initial
 * player state and render the `App` component.
 *
 * The selected camera, day and time are read from the
 * URL so the current view can be shared or bookmarked.
 *
 * The timeline height is read from a cookie so the page is
 * rendered at the height the user last resized it to.
 *
 * @param props The component props
 * @returns The `AppPage` component
 */
const AppPage = async ({ searchParams }: Props): Promise<ReactElement> => {
  const params = await searchParams;

  const [status, cameras, days, cookieStore] = await Promise.all([
    getStatus(),
    getCameras(),
    getDays(),
    cookies(),
  ]);

  const savedHeight = Number(cookieStore.get(timelineHeightCookie)?.value);
  const timelineHeight = (Number.isInteger(savedHeight) && savedHeight > 0) ? savedHeight : undefined;

  // Use the day from the URL if it has footage,
  // otherwise default to the latest day
  const day = days.find((item) => item.day === params.day)?.day ?? days.at(-1)?.day;
  const dayData = (day != null) ? await getDay(day) : undefined;

  // Use the camera from the URL if it exists, otherwise
  // default to the first camera with events on the day
  const camera = dayData?.cameras.find((item) => item.cameraId === params.camera) ??
    dayData?.cameras.find((item) => item.events.length > 0);

  const time = (typeof params.time === 'string') ? parseTime(params.time) : undefined;

  return (
    <PlayerProvider initialState={
      {
        status: status,
        cameras: cameras,
        days: days,
        dayData: dayData,
        cameraId: camera?.cameraId ?? cameras.at(0)?.id,
        position: time ?? camera?.events.at(0)?.start ?? 0,
      }
    }
    >
      <App initialTimelineHeight={timelineHeight} />
    </PlayerProvider>
  );
};

export default AppPage;
