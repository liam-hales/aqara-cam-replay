'use client';

import { FunctionComponent, ReactElement, useRef, useState } from 'react';
import { EmptyState, Header, PlayerControls, ResizeHandle, Sidebar, Timeline, VideoPlayer } from './';
import { useKeyboardShortcuts, usePlayer } from '../hooks';
import { seekSeconds, speeds, timelineHeightCookie, cookieMaxAge } from '../constants';

/**
 * The `App` component props
 *
 * - `initialTimelineHeight` is the height, in pixels, the timeline was
 * last resized to, or `undefined` to use the default height
 */
interface Props {
  readonly initialTimelineHeight?: number;
}

/**
 * Used to save the timeline height in a cookie so it is used
 * the next time the page is loaded, or remove the cookie when
 * the height has been reset
 *
 * @param height The height in pixels, or `undefined` to remove it
 */
const saveTimelineHeight = (height?: number): void => {
  const maxAge = (height != null) ? cookieMaxAge : 0;
  document.cookie = `${timelineHeightCookie}=${height ?? ''}; path=/; max-age=${maxAge}; samesite=lax`;
};

/**
 * The component responsible for rendering the main application,
 * its layout and any downstream child components
 *
 * @param props The component props
 * @returns The `App` component
 */
const App: FunctionComponent<Props> = ({ initialTimelineHeight }): ReactElement<Props> => {
  const {
    status,
    cameras,
    days,
    cameraId,
    position,
    speed,
    seek,
    togglePlay,
    toggleMute,
    nextEvent,
    previousEvent,
    setSpeed,
    selectCamera,
  } = usePlayer();

  const timelineRef = useRef<HTMLDivElement>(null);
  const resizeStartHeightRef = useRef<number | undefined>(undefined);
  const [timelineHeight, setTimelineHeight] = useState<number | undefined>(initialTimelineHeight);

  /**
   * Used to store the height of the timeline when
   * resizing starts so the drag offset can be applied
   */
  const handleResizeStart = (): void => {
    resizeStartHeightRef.current = timelineRef.current?.offsetHeight;
  };

  /**
   * Used to resize the timeline as the handle is dragged, dragging
   * up makes the timeline taller and the video player shorter.
   *
   * _Note — The height is not clamped as the layout already stops the
   * timeline shrinking below its content or the video player shrinking
   * below its minimum height_
   *
   * @param offset The distance, in pixels, the handle has been dragged
   */
  const handleResize = (offset: number): void => {
    const startHeight = resizeStartHeightRef.current;

    if (startHeight != null) {
      setTimelineHeight(Math.max(startHeight - offset, 0));
    }
  };

  /**
   * Used to sync the height with the rendered height once resizing ends,
   * so dragging past the limits does not leave a height that cannot be
   * shown, and save it so it is remembered when the page is reloaded
   */
  const handleResizeEnd = (): void => {
    const timeline = timelineRef.current;
    resizeStartHeightRef.current = undefined;

    if (timeline != null) {
      setTimelineHeight(timeline.offsetHeight);
      saveTimelineHeight(timeline.offsetHeight);
    }
  };

  /**
   * Used to reset the timeline to its default
   * height and forget the saved height
   */
  const handleResizeReset = (): void => {
    setTimelineHeight(undefined);
    saveTimelineHeight(undefined);
  };

  /**
   * Used to select the camera before or
   * after the selected camera in the list
   *
   * @param offset The number of cameras to move by
   */
  const moveCamera = (offset: number): void => {
    const index = cameras.findIndex((camera) => camera.id === cameraId);
    const next = cameras.at((index + offset + cameras.length) % cameras.length);

    if (next != null) {
      selectCamera(next.id);
    }
  };

  /**
   * Used to select the speed before or
   * after the current playback speed
   *
   * @param offset The number of speeds to move by
   */
  const moveSpeed = (offset: number): void => {
    const index = speeds.indexOf(speed);
    const next = speeds.at(Math.min(Math.max(index + offset, 0), speeds.length - 1));

    if (next != null) {
      setSpeed(next);
    }
  };

  useKeyboardShortcuts({
    space: togglePlay,
    keyk: togglePlay,
    keym: toggleMute,
    keyj: previousEvent,
    keyl: nextEvent,
    bracketleft: () => moveSpeed(-1),
    bracketright: () => moveSpeed(1),
    arrowup: () => moveCamera(-1),
    arrowdown: () => moveCamera(1),
    arrowleft: () => seek(position - seekSeconds, {
      direction: 'backward',
    }),
    arrowright: () => seek(position + seekSeconds, {
      direction: 'forward',
    }),
  });

  const hasFootage = (cameras.length > 0 && days.length > 0);

  return (
    <div className="h-full min-w-5xl flex flex-col gap-y-3 p-3">
      {
        (hasFootage === true)
          ? (
              <div className="flex-1 min-h-0 flex flex-row gap-x-3">
                <div className="w-76 shrink-0 flex flex-col gap-y-3">
                  <Header className="enter-down" />
                  <Sidebar className="flex-1 min-h-0 enter-up" />
                </div>
                <main className="flex-1 min-w-0 flex flex-col enter-up">
                  <div className="group relative flex-1 min-h-64 flex flex-col">
                    <VideoPlayer className="flex-1 min-h-0" />
                    <PlayerControls className="absolute inset-x-3 bottom-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 data-downloading:opacity-100" />
                  </div>
                  {/* The handle is the same height as the gap so it sits between the video player and timeline */}
                  <ResizeHandle
                    label="Drag to resize the timeline, double click to reset"
                    onResizeStart={handleResizeStart}
                    onResize={handleResize}
                    onResizeEnd={handleResizeEnd}
                    onReset={handleResizeReset}
                  />
                  <Timeline
                    ref={timelineRef}
                    height={timelineHeight}
                  />
                </main>
              </div>
            )
          : (
              <>
                {/* The header is hidden while the footage is scanned for the first time */}
                {
                  (status.scan.lastRun != null) && (
                    <Header className="w-76 enter-down" />
                  )
                }
                <EmptyState className="flex-1 enter-up" />
              </>
            )
      }
    </div>
  );
};

export default App;
