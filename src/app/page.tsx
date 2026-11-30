import { ReactElement } from 'react';
import { cookies } from 'next/headers';
import { App } from '../components';
import { PlayerProvider } from '../providers';
import { getCameras, getDays, getEvents, getSettings, getStatus } from '../server/services';
import { parsePreferences } from '../server/helpers';
import { parseTime } from '../helpers';
import { preferencesCookie, timelineHeightCookie } from '../constants';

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
 * The timeline height and playback preferences are read from cookies so
 * the page is rendered the way the user last left it in this browser.
 *
 * @param props The component props
 * @returns The `AppPage` component
 */
const AppPage = async ({ searchParams }: Props): Promise<ReactElement> => {
  const params = await searchParams;

  const [status, cameras, days, settings, cookieStore] = await Promise.all([
    getStatus(),
    getCameras(),
    getDays(),
    getSettings(),
    cookies(),
  ]);

  const savedHeight = Number(cookieStore.get(timelineHeightCookie)?.value);
  const timelineHeight = (Number.isInteger(savedHeight) && savedHeight > 0) ? savedHeight : undefined;
  const preferences = parsePreferences(cookieStore.get(preferencesCookie)?.value);

  // Use the day from the URL if it has footage,
  // otherwise default to the latest day
  const day = days.find((item) => item.date === params.day)?.date ?? days.at(-1)?.date;
  const events = (day != null)
    ? await getEvents({
        date: day,
      })
    : [];

  // Use the camera from the URL if it exists, otherwise
  // default to the first camera with events on the day
  const camera = cameras.find((item) => item.id === params.camera) ??
    cameras.find((item) => events.some((event) => event.cameraId === item.id));

  const time = (typeof params.time === 'string') ? parseTime(params.time) : undefined;

  return (
    <PlayerProvider initialState={
      {
        status: status,
        settings: settings,
        preferences: preferences,
        cameras: cameras,
        days: days,
        day: day,
        events: events,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        cameraId: camera?.id ?? cameras.at(0)?.id,
        position: time,
      }
    }
    >
      <App initialTimelineHeight={timelineHeight} />
    </PlayerProvider>
  );
};

export default AppPage;
