'use client';

import { FunctionComponent, ReactElement, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { PlayerContext } from '../context';
import { SeekOptions, VideoSlot } from '../context/types';
import { Camera, Day, FootageEvent, JobStatus, Preferences, Settings, Speed, TimelineClip, TimelineEvent } from '../types';
import { busyRefreshInterval, cookieMaxAge, preferencesCookie, refreshInterval, seekSeconds } from '../constants';
import { fetchApi, formatTime, toTimelineEvents } from '../helpers';

/**
 * Describes the initial state passed to the
 * `PlayerProvider`, loaded on the server
 *
 * - `day` is the selected day in the `YYYY-MM-DD` format
 * - `events` is the events recorded on the selected day by every camera
 * - `timeZone` is the time zone of the server, which must match the time zone the cameras are set to
 * - `position` is the number of seconds into the day to start from, defaults to the first event
 */
export interface InitialPlayerState {
  readonly status: JobStatus;
  readonly settings: Settings;
  readonly preferences: Preferences;
  readonly cameras: Camera[];
  readonly days: Day[];
  readonly day?: string;
  readonly events: FootageEvent[];
  readonly timeZone: string;
  readonly cameraId?: string;
  readonly position?: number;
}

/**
 * The `PlayerProvider` component props
 */
interface Props {
  readonly initialState: InitialPlayerState;
  readonly children: ReactNode;
}

/**
 * Describes the resolved clip and
 * offset for a position in the day
 */
interface ResolvedPosition {
  readonly index: number;
  readonly offset: number;
}

/**
 * Used to get the ID of the first camera, in the order the
 * cameras have been arranged in, that has events on the day
 *
 * @param cameras The cameras
 * @param events The events recorded on the day by every camera
 * @returns The camera ID or `undefined` if there are no events
 */
const getFirstCameraId = (cameras: Camera[], events: TimelineEvent[]): string | undefined => {
  return cameras.find((camera) => events.some((event) => event.cameraId === camera.id))?.id;
};

/**
 * Used to fetch the events recorded on a day by every camera
 * and convert them into the events used by the timeline
 *
 * @param day The day in the `YYYY-MM-DD` format
 * @param timeZone The time zone the cameras are set to
 * @returns The timeline events
 */
const fetchDayEvents = async (day: string, timeZone: string): Promise<TimelineEvent[]> => {
  const events = await fetchApi<FootageEvent[]>(`/days/${day}/events`);

  return toTimelineEvents({
    day: day,
    events: events,
    timeZone: timeZone,
  });
};

/**
 * Used to save the playback preferences in a cookie so
 * they are used the next time the page is loaded
 *
 * @param preferences The playback preferences
 */
const savePreferences = (preferences: Preferences): void => {
  const value = encodeURIComponent(JSON.stringify(preferences));
  document.cookie = `${preferencesCookie}=${value}; path=/; max-age=${cookieMaxAge}; samesite=lax`;
};

/**
 * Used to provide the `PlayerContext` value which consists of the
 * player state and actions, including the video playback engine.
 *
 * The playback engine uses two video slots, one plays the current clip while
 * the other preloads the next clip, so playback continues straight into the
 * next clip of an event and jumps over the gaps between events.
 *
 * @param props The component props
 * @returns The `PlayerProvider` component
 * @example
 *
 * return (
 *   <PlayerProvider initialState={initialState}>
 *     { ... }
 *   </PlayerProvider>
 * );
 */
const PlayerProvider: FunctionComponent<Props> = ({ initialState, children }): ReactElement<Props> => {
  const { timeZone } = initialState;

  const [environment, setEnvironment] = useState<'client' | 'server'>('server');
  const [status, setStatus] = useState<JobStatus>(initialState.status);
  const [settings, setSettings] = useState<Settings>(initialState.settings);
  const [preferences, setPreferences] = useState<Preferences>(initialState.preferences);

  const [cameras, setCameras] = useState<Camera[]>(initialState.cameras);
  const [days, setDays] = useState<Day[]>(initialState.days);
  const [day, setDay] = useState<string | undefined>(initialState.day);
  const [dayEvents, setDayEvents] = useState<TimelineEvent[]>(() => {
    return (initialState.day != null)
      ? toTimelineEvents({
          day: initialState.day,
          events: initialState.events,
          timeZone: timeZone,
        })
      : [];
  });
  const [isLoadingDay, setIsLoadingDay] = useState<boolean>(false);
  const [cameraId, setCameraId] = useState<string | undefined>(initialState.cameraId);

  // Default to the start of the first event recorded by
  // the selected camera if no position has been given
  const [position, setPosition] = useState<number>(() => {
    return initialState.position ??
      dayEvents.find((event) => event.cameraId === initialState.cameraId)?.start ??
      0;
  });
  const [seekCount, setSeekCount] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(initialState.preferences.isMuted);
  const [speed, setSpeedState] = useState<Speed>(initialState.preferences.speed);
  const [activeSlot, setActiveSlot] = useState<VideoSlot>(0);

  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);

  const events = useMemo(() => dayEvents.filter((event) => event.cameraId === cameraId), [dayEvents, cameraId]);
  const clips = useMemo(() => events.flatMap((event) => event.clips), [events]);

  /**
   * Used to store the playback engine state which is
   * mutated outside of rendering by the video events
   *
   * - `sources` is the video URL loaded into each slot
   * - `slot` is the active slot playing the current clip
   * - `clipId` is the ID of the current clip
   */
  const engine = useRef<{
    sources: [string | undefined, string | undefined];
    slot: VideoSlot;
    clipId?: string;
  }>({
    sources: [undefined, undefined],
    slot: 0,
  });

  /**
   * Used to store the latest state so the playback engine
   * can access it from async callbacks and video events
   */
  const latest = useRef({
    day: day,
    cameraId: cameraId,
    events: events,
    clips: clips,
    isPlaying: isPlaying,
    isMuted: isMuted,
    speed: speed,
  });

  /**
   * Used to store the position to seek to once the
   * selected camera or day has changed and loaded
   */
  const pendingPosition = useRef<number | undefined>(undefined);

  /**
   * Used to keep the `latest` ref in sync with the state, this must
   * be the first effect so the other effects use the latest state
   */
  useEffect(() => {
    latest.current = {
      day: day,
      cameraId: cameraId,
      events: events,
      clips: clips,
      isPlaying: isPlaying,
      isMuted: isMuted,
      speed: speed,
    };
  });

  /**
   * Used to set the environment state to
   * `client` when the component mounts
   */
  useEffect(() => setEnvironment('client'), []);

  /**
   * Used to get the video element for a given slot
   *
   * @param slot The video slot
   * @returns The video element
   */
  const getVideo = (slot: VideoSlot): HTMLVideoElement | null => {
    return (slot === 0) ? videoA.current : videoB.current;
  };

  /**
   * Used to build the video URL for a
   * clip using the latest camera
   *
   * @param clip The clip
   * @returns The clip video URL
   */
  const getClipUrl = (clip: TimelineClip): string => {
    const { cameraId = '' } = latest.current;
    return `/api/cameras/${encodeURIComponent(cameraId)}/clips/${clip.id}/video`;
  };

  /**
   * Used to load a clip into a video slot, if the
   * clip is already loaded then it is not reloaded
   *
   * @param slot The video slot
   * @param clip The clip to load
   * @returns The video element
   */
  const loadSlot = (slot: VideoSlot, clip: TimelineClip): HTMLVideoElement | null => {
    const video = getVideo(slot);
    const url = getClipUrl(clip);

    if (video == null) {
      return null;
    }

    if (engine.current.sources[slot] !== url) {
      engine.current.sources[slot] = url;
      video.src = url;
    }

    // Setting the source resets the playback rate, so make sure the
    // speed and muted state are re-applied each time a clip is loaded
    video.defaultPlaybackRate = latest.current.speed;
    video.playbackRate = latest.current.speed;
    video.muted = latest.current.isMuted;

    return video;
  };

  /**
   * Used to preload the clip after a given clip
   * into the standby video slot
   *
   * @param index The index of the current clip
   */
  const preloadNext = (index: number): void => {
    const next = latest.current.clips.at(index + 1);
    const standby = (engine.current.slot === 0) ? 1 : 0;

    if (next == null) {
      return;
    }

    const video = loadSlot(standby, next);

    if (video != null && video.currentTime !== 0) {
      video.currentTime = 0;
    }
  };

  /**
   * Used to play a clip from a given offset, using the standby slot if it
   * has already preloaded the clip, and then preload the clip after it
   *
   * @param index The index of the clip to play
   * @param offset The number of seconds into the clip to play from
   * @param shouldPlay Whether to start playing or stay paused
   */
  const playClip = (index: number, offset: number, shouldPlay: boolean): void => {
    const clip = latest.current.clips.at(index);
    const current = engine.current.slot;
    const standby = (current === 0) ? 1 : 0;

    if (clip == null) {
      return;
    }

    // Use the standby slot if it has already preloaded the
    // clip, otherwise load the clip into the active slot
    const url = getClipUrl(clip);
    const slot = (engine.current.sources[current] !== url && engine.current.sources[standby] === url)
      ? standby
      : current;

    const video = loadSlot(slot, clip);

    if (video == null) {
      return;
    }

    video.currentTime = offset;

    // If the clip is being played from the standby slot then
    // pause the previous clip and make the standby slot active
    if (slot !== current) {
      getVideo(current)?.pause();
      engine.current.slot = slot;
      setActiveSlot(slot);
    }

    engine.current.clipId = clip.id;
    setPosition(clip.start + offset);

    if (shouldPlay === true) {
      void (async (): Promise<void> => {
        try {
          await video.play();
        }
        catch (error) {
          // An `AbortError` is thrown when the source changes before
          // playback starts which is expected and can be ignored
          if (error instanceof Error && error.name !== 'AbortError') {
            console.error('playClip() -> ', error);
            setIsPlaying(false);
          }
        }
      })();
    }
    else {
      video.pause();
    }

    preloadNext(index);
  };

  /**
   * Used to resolve a position in the day into a clip and an offset, if the
   * position is in a gap between events then the closest event in the given
   * direction is used
   *
   * @param target The number of seconds into the day
   * @param direction The seek direction
   * @returns The resolved clip index and offset
   */
  const resolvePosition = (target: number, direction: SeekOptions['direction'] = 'forward'): ResolvedPosition | undefined => {
    const { clips, events } = latest.current;

    const containing = clips.findIndex((clip) => target >= clip.start && target < (clip.start + clip.duration));
    if (containing !== -1) {
      return {
        index: containing,
        offset: target - clips[containing].start,
      };
    }

    // When seeking backwards into a gap, land just
    // before the end of the previous event
    if (direction === 'backward') {
      const previous = clips.findLastIndex((clip) => (clip.start + clip.duration) <= target);
      if (previous !== -1) {
        return {
          index: previous,
          offset: Math.max(clips[previous].duration - seekSeconds, 0),
        };
      }
    }

    const next = clips.findIndex((clip) => clip.start >= target);
    if (next !== -1) {
      return {
        index: next,
        offset: 0,
      };
    }

    // If the position is after the last event then
    // land at the start of the last event
    const lastEvent = events.at(-1);
    const lastIndex = clips.findIndex((clip) => clip === lastEvent?.clips[0]);

    return (lastIndex !== -1)
      ? {
          index: lastIndex,
          offset: 0,
        }
      : undefined;
  };

  /**
   * Used to seek to a position in the day, if the position is in a gap
   * between events then the closest event in the given direction is used
   *
   * @param target The number of seconds into the day
   * @param options The seek options
   */
  const seek = (target: number, options: SeekOptions = {}): void => {
    const { direction, play = latest.current.isPlaying } = options;
    const resolved = resolvePosition(target, direction);

    setSeekCount((count) => count + 1);

    if (resolved == null) {
      setPosition(target);
      return;
    }

    playClip(resolved.index, resolved.offset, play);
  };

  /**
   * Used to read the current position from the
   * active video and update the position state
   */
  const syncPosition = (): void => {
    const video = getVideo(engine.current.slot);
    const clip = latest.current.clips.find((item) => item.id === engine.current.clipId);

    if (video != null && clip != null) {
      setPosition(clip.start + video.currentTime);
    }
  };

  /**
   * Used to reset both video slots and seek to the pending position
   * when the selected camera or day changes, including on mount
   */
  useEffect(() => {
    for (const slot of [0, 1] as const) {
      const video = getVideo(slot);

      if (video != null) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    }

    engine.current = {
      sources: [undefined, undefined],
      slot: engine.current.slot,
    };

    const target = pendingPosition.current ?? position;
    pendingPosition.current = undefined;

    seek(target, {
      play: latest.current.isPlaying,
    });
  }, [cameraId, day]);

  /**
   * Used to update the position state from the active video every 100ms
   * while playing, an interval is used rather than an animation frame so
   * the position still updates when the tab is in the background
   */
  useEffect(() => {
    if (isPlaying === false) {
      return;
    }

    const interval = setInterval(syncPosition, 100);
    return () => {
      clearInterval(interval);
    };
  }, [isPlaying]);

  /**
   * Used to keep the URL in sync with the selected camera, day
   * and position so the current view can be shared or bookmarked
   */
  useEffect(() => {
    if (day == null || cameraId == null || isPlaying === true) {
      return;
    }

    const params = new URLSearchParams({
      camera: cameraId,
      day: day,
      time: formatTime(position).replaceAll(':', ''),
    });

    window.history.replaceState(null, '', `?${params.toString()}`);
  }, [cameraId, day, position, isPlaying]);

  /**
   * Used to fetch the latest status, cameras and days, and the
   * selected day if it is the latest day, so new footage appears
   */
  const refresh = async (): Promise<void> => {
    const [nextStatus, nextCameras, nextDays] = await Promise.all([
      fetchApi<JobStatus>('/status'),
      fetchApi<Camera[]>('/cameras'),
      fetchApi<Day[]>('/days'),
    ]);

    setStatus(nextStatus);
    setCameras(nextCameras);
    setDays(nextDays);

    const currentDay = latest.current.day;
    const latestDay = nextDays.at(-1)?.date;

    // Only fetch the events if the selected day is the latest
    // day as that is the only day new footage will be added to
    if (latestDay == null || (currentDay != null && currentDay !== latestDay)) {
      return;
    }

    const nextEvents = await fetchDayEvents(currentDay ?? latestDay, timeZone);

    // If no day was selected because the footage was still being
    // scanned then select the latest day and the first camera with events
    if (currentDay == null) {
      const nextCameraId = getFirstCameraId(nextCameras, nextEvents);

      pendingPosition.current = nextEvents.find((event) => event.cameraId === nextCameraId)?.start;
      setCameraId(nextCameraId);
      setDay(latestDay);
    }

    setDayEvents(nextEvents);
  };

  const hasScanned = (status.scan.lastRun != null);

  /**
   * Used to periodically refresh the data, more often while the
   * footage is being scanned or its thumbnails are being generated
   */
  useEffect(() => {
    const isBusy = (
      hasScanned === false ||
      status.scan.isRunning === true ||
      days.length === 0 ||
      status.thumbnails.isPending === true ||
      status.thumbnails.isRunning === true
    );
    const interval = setInterval(() => {
      void (async (): Promise<void> => {
        try {
          await refresh();
        }
        catch (error) {
          console.error('refresh() -> ', error);
        }
      })();
    }, (isBusy === true) ? busyRefreshInterval : refreshInterval);

    return () => {
      clearInterval(interval);
    };
  }, [hasScanned, status.scan.isRunning, status.thumbnails.isPending, status.thumbnails.isRunning, days.length]);

  /**
   * Used to update one or more of the app settings,
   * which are shared by every browser
   *
   * @param update The settings to change
   */
  const updateSettings = async (update: Partial<Settings>): Promise<void> => {
    const previousSettings = settings;

    // Update the settings straight away so the
    // menu does not wait for the request
    setSettings((previous) => ({
      ...previous,
      ...update,
    }));

    const headers = new Headers();
    headers.set('Content-Type', 'application/json');

    try {
      const nextSettings = await fetchApi<Settings>('/settings', {
        method: 'PATCH',
        headers: headers,
        body: JSON.stringify(update),
      });

      setSettings(nextSettings);
    }
    catch (error) {
      // Put the settings back to their previous
      // values if the new settings were not saved
      setSettings(previousSettings);
      console.error('updateSettings() -> ', error);
      return;
    }

    // Fetch the status straight away as changing a setting can start
    // a job, such as turning thumbnails on, so the dialog shows it running
    try {
      setStatus(await fetchApi<JobStatus>('/status'));
    }
    catch (error) {
      console.error('updateSettings() -> ', error);
    }
  };

  /**
   * Used to update one or more of the playback preferences,
   * which are saved in this browser and used on the next load
   *
   * @param update The preferences to change
   */
  const updatePreferences = (update: Partial<Preferences>): void => {
    const nextPreferences: Preferences = {
      ...preferences,
      ...update,
    };

    setPreferences(nextPreferences);
    savePreferences(nextPreferences);
  };

  /**
   * Used to scan the footage straight away
   * rather than waiting for the next scan
   */
  const scanNow = async (): Promise<void> => {
    try {
      const nextStatus = await fetchApi<JobStatus>('/jobs/scan', {
        method: 'POST',
      });

      setStatus(nextStatus);

      // If the scan has already finished then refresh straight away, otherwise
      // the faster refresh used while scanning picks up the new footage
      if (nextStatus.scan.isRunning === false) {
        await refresh();
      }
    }
    catch (error) {
      console.error('scanNow() -> ', error);
    }
  };

  /**
   * Used to generate the next batch of thumbnails
   * straight away rather than waiting for the next batch
   */
  const generateThumbnailsNow = async (): Promise<void> => {
    try {
      const nextStatus = await fetchApi<JobStatus>('/jobs/thumbnails', {
        method: 'POST',
      });

      // The faster refresh used while a batch is running
      // picks up the new thumbnails as they are made
      setStatus(nextStatus);
    }
    catch (error) {
      console.error('generateThumbnailsNow() -> ', error);
    }
  };

  /**
   * Used to select the day to play
   * the footage from
   *
   * @param nextDay The day in the `YYYY-MM-DD` format
   */
  const selectDay = async (nextDay: string): Promise<void> => {
    if (nextDay === day) {
      return;
    }

    setIsLoadingDay(true);
    setIsPlaying(false);

    try {
      const nextEvents = await fetchDayEvents(nextDay, timeZone);

      // If the selected camera has no events on the new day
      // then switch to the first camera that does
      const nextCameraId = (nextEvents.some((event) => event.cameraId === cameraId) === true)
        ? cameraId
        : getFirstCameraId(cameras, nextEvents);

      pendingPosition.current = nextEvents.find((event) => event.cameraId === nextCameraId)?.start ?? 0;
      setDay(nextDay);
      setDayEvents(nextEvents);

      if (nextCameraId != null) {
        setCameraId(nextCameraId);
      }
    }
    catch (error) {
      console.error('selectDay() -> ', error);
    }
    finally {
      setIsLoadingDay(false);
    }
  };

  /**
   * Used to select the camera to play the footage from, keeping
   * the current position unless a new position is given
   *
   * @param nextCameraId The camera ID
   * @param nextPosition The position to play from
   */
  const selectCamera = (nextCameraId: string, nextPosition?: number): void => {
    if (nextCameraId === cameraId) {
      if (nextPosition != null) {
        seek(nextPosition);
      }

      return;
    }

    pendingPosition.current = nextPosition ?? position;
    setCameraId(nextCameraId);
  };

  /**
   * Used to assign a name
   * to a camera
   *
   * @param id The camera ID
   * @param name The new camera name
   */
  const renameCamera = async (id: string, name: string): Promise<void> => {
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');

    const camera = await fetchApi<Camera>(`/cameras/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: headers,
      body: JSON.stringify({
        name: name,
      }),
    });

    setCameras((previous) => previous.map((item) => (item.id === camera.id) ? camera : item));
  };

  /**
   * Used to change the order the cameras are listed
   * in, which is also the order of the timeline lanes
   *
   * @param cameraIds The camera IDs in their new order
   */
  const reorderCameras = async (cameraIds: string[]): Promise<void> => {
    const previousCameras = cameras;

    // Reorder the cameras straight away so the list and timeline
    // do not wait for the request, any cameras not given are put last
    setCameras((previous) => [
      ...cameraIds.flatMap((id) => previous.filter((camera) => camera.id === id)),
      ...previous.filter((camera) => cameraIds.includes(camera.id) === false),
    ]);

    const headers = new Headers();
    headers.set('Content-Type', 'application/json');

    try {
      const nextCameras = await fetchApi<Camera[]>('/cameras/order', {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify({
          cameraIds: cameraIds,
        }),
      });

      setCameras(nextCameras);
    }
    catch (error) {
      // Put the cameras back in their previous
      // order if the new order was not saved
      setCameras(previousCameras);
      console.error('reorderCameras() -> ', error);
    }
  };

  /**
   * Used to toggle between
   * playing and pausing
   */
  const togglePlay = (): void => {
    const video = getVideo(engine.current.slot);

    // If no clip has been loaded yet then load
    // the clip at the current position and play
    if (video == null || engine.current.clipId == null) {
      setIsPlaying(true);
      seek(position, {
        play: true,
      });

      return;
    }

    if (isPlaying === true) {
      video.pause();
      setIsPlaying(false);
      syncPosition();
      return;
    }

    setIsPlaying(true);

    void (async (): Promise<void> => {
      try {
        await video.play();
      }
      catch (error) {
        console.error('togglePlay() -> ', error);
        setIsPlaying(false);
      }
    })();
  };

  /**
   * Used to set the
   * playback speed
   *
   * @param nextSpeed The playback speed
   */
  const setSpeed = (nextSpeed: Speed): void => {
    for (const slot of [0, 1] as const) {
      const video = getVideo(slot);

      if (video != null) {
        video.defaultPlaybackRate = nextSpeed;
        video.playbackRate = nextSpeed;
      }
    }

    setSpeedState(nextSpeed);
  };

  /**
   * Used to toggle the
   * audio on and off
   */
  const toggleMute = (): void => {
    for (const slot of [0, 1] as const) {
      const video = getVideo(slot);

      if (video != null) {
        video.muted = !isMuted;
      }
    }

    setIsMuted(!isMuted);
  };

  /**
   * Used to skip to the
   * start of the next event
   */
  const nextEvent = (): void => {
    const next = events.find((event) => event.start > (position + 0.5));

    if (next != null) {
      seek(next.start);
    }
  };

  /**
   * Used to skip to the start of the current event,
   * or the previous event if already at the start
   */
  const previousEvent = (): void => {
    const current = events.findLast((event) => event.start <= position);

    // If more than 3 seconds into the current event then
    // skip back to the start of the current event
    if (current != null && (position - current.start) > 3) {
      seek(current.start);
      return;
    }

    const previous = events.findLast((event) => event.start < (current?.start ?? position));
    const target = previous ?? current;

    if (target != null) {
      seek(target.start);
    }
  };

  /**
   * Used to handle a video slot reaching the end of its clip,
   * playing the next clip or stopping if it was the last clip
   *
   * @param slot The video slot
   */
  const handleEnded = (slot: VideoSlot): void => {
    if (slot !== engine.current.slot) {
      return;
    }

    const index = latest.current.clips.findIndex((clip) => clip.id === engine.current.clipId);
    const next = latest.current.clips.at(index + 1);

    if (index === -1 || next == null) {
      setIsPlaying(false);
      syncPosition();
      return;
    }

    playClip(index + 1, 0, true);
  };

  /**
   * Used to handle a video slot
   * starting or stopping buffering
   *
   * @param slot The video slot
   * @param value Whether the video is buffering
   */
  const handleBuffering = (slot: VideoSlot, value: boolean): void => {
    if (slot === engine.current.slot) {
      setIsBuffering(value);
    }
  };

  const currentEvent = events.find((event) => position >= event.start && position <= event.end);
  const currentClip = clips.find((clip) => position >= clip.start && position < (clip.start + clip.duration));

  return (
    <PlayerContext.Provider value={
      {
        environment: environment,
        status: status,
        settings: settings,
        preferences: preferences,
        cameras: cameras,
        days: days,
        day: day,
        dayEvents: dayEvents,
        isLoadingDay: isLoadingDay,
        cameraId: cameraId,
        events: events,
        currentEvent: currentEvent,
        currentClip: currentClip,
        position: position,
        seekCount: seekCount,
        isPlaying: isPlaying,
        isBuffering: isBuffering,
        isMuted: isMuted,
        speed: speed,
        activeSlot: activeSlot,
        videoRefs: [videoA, videoB],
        updateSettings: updateSettings,
        updatePreferences: updatePreferences,
        scanNow: scanNow,
        generateThumbnailsNow: generateThumbnailsNow,
        selectDay: selectDay,
        selectCamera: selectCamera,
        renameCamera: renameCamera,
        reorderCameras: reorderCameras,
        seek: seek,
        togglePlay: togglePlay,
        setSpeed: setSpeed,
        toggleMute: toggleMute,
        nextEvent: nextEvent,
        previousEvent: previousEvent,
        handleEnded: handleEnded,
        handleBuffering: handleBuffering,
      }
    }
    >
      {children}
    </PlayerContext.Provider>
  );
};

export default PlayerProvider;
