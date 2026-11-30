'use client';

import { CSSProperties, FunctionComponent, PointerEvent, ReactElement, useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { IconButton, TimelineLane, TimelineRuler, TimelineTooltip } from '../';
import { usePlayer } from '../../hooks';
import { BaseProps, TimelineClip, TimelineEvent } from '../../types';
import { TimelineTarget, TimelineView } from '../types';
import { daySeconds, minTimelineSpan } from '../../constants';
import { formatTime, getCameraName } from '../../helpers';

/**
 * The `Timeline` component props
 *
 * - `height` is the height, in pixels, the timeline has been resized to, the
 * lanes grow to fill it and it is never shorter than its content
 */
interface Props extends BaseProps<HTMLDivElement> {
  readonly height?: number;
}

/**
 * Defines the default timeline view
 * which shows the whole day
 */
const fullDayView: TimelineView = {
  start: 0,
  span: daySeconds,
};

/**
 * The distance, in pixels, a clip can be from the pointer and still be
 * snapped to, so tiny clips can be clicked when zoomed out
 */
const snapDistance = 8;

/**
 * Used for the lanes of the cameras without any events, so the
 * lanes are given the same array each render and are not re-rendered
 */
const noEvents: TimelineEvent[] = [];

/**
 * Used to clamp a timeline view so it stays within the
 * day and the span is within the allowed zoom levels
 *
 * @param start The number of seconds into the day the view starts
 * @param span The number of seconds the view covers
 * @returns The clamped timeline view
 */
const clampView = (start: number, span: number): TimelineView => {
  const clampedSpan = Math.min(Math.max(span, minTimelineSpan), daySeconds);
  const clampedStart = Math.min(Math.max(start, 0), daySeconds - clampedSpan);

  return {
    start: clampedStart,
    span: clampedSpan,
  };
};

/**
 * Used to render the day timeline, which shows a lane for each camera
 * with its events and the gaps between them. The timeline can be zoomed
 * by scrolling, panned by dragging and clicked to play from that point.
 *
 * @param props The component props
 * @returns The `Timeline` component
 */
const Timeline: FunctionComponent<Props> = ({ ref, className, height }): ReactElement<Props> => {
  const { cameras, day, dayEvents, cameraId, position, seekCount, isPlaying, seek, selectCamera } = usePlayer();

  const trackRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(0);
  const [view, setView] = useState<TimelineView>(fullDayView);
  const [hover, setHover] = useState<TimelineTarget | undefined>();
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isFollowing, setIsFollowing] = useState<boolean>(true);

  const isPlayheadVisible = (position >= view.start && position <= (view.start + view.span));
  const eventsByCamera = useMemo(() => Map.groupBy(dayEvents, (event) => event.cameraId), [dayEvents]);

  /**
   * Used to convert a number of seconds
   * into the day into an `x` position
   *
   * @param time The number of seconds into the day
   * @returns The `x` position in pixels
   */
  const toX = (time: number): number => ((time - view.start) / view.span) * width;

  /**
   * Used to keep the width state in sync with
   * the width of the timeline track
   */
  useEffect(() => {
    const track = trackRef.current;

    if (track == null) {
      return;
    }

    const observer = new ResizeObserver(() => setWidth(track.clientWidth));
    observer.observe(track);
    setWidth(track.clientWidth);

    return () => {
      observer.disconnect();
    };
  }, []);

  /**
   * Used to reset the view to show the
   * whole day when the day changes
   */
  useEffect(() => {
    setView(fullDayView);
  }, [day]);

  /**
   * Used to follow the playhead again when the player
   * seeks, for example when skipping to the next event
   */
  useEffect(() => {
    setIsFollowing(true);
  }, [seekCount]);

  /**
   * Used to move the view to follow the playhead when it moves outside of
   * the visible window. Once the view is panned or zoomed away from the
   * playhead it is left where it is, until the playhead is back in view
   * or the player seeks.
   */
  useEffect(() => {
    if (isDragging === true) {
      return;
    }

    if (isPlayheadVisible === true) {
      setIsFollowing(true);
      return;
    }

    if (isFollowing === true) {
      setView(clampView(position - (view.span * 0.1), view.span));
    }
  }, [position, isFollowing]);

  /**
   * Used to zoom the timeline when scrolling and pan the timeline when
   * scrolling horizontally, the listener is added manually so it is not
   * passive and the page scroll can be prevented
   */
  useEffect(() => {
    const track = trackRef.current;

    if (track == null) {
      return;
    }

    const listener = (event: WheelEvent): void => {
      event.preventDefault();
      setIsFollowing(false);

      const rect = track.getBoundingClientRect();
      const ratio = (event.clientX - rect.left) / rect.width;
      const isPan = (event.shiftKey === true || Math.abs(event.deltaX) > Math.abs(event.deltaY));

      setView((current) => {
        // If panning then move the view
        // by the scroll distance
        if (isPan === true) {
          const delta = (event.shiftKey === true) ? event.deltaY : event.deltaX;
          return clampView(current.start + ((delta / rect.width) * current.span), current.span);
        }

        // Zoom around the time under the pointer so
        // it stays in the same place on screen
        const anchor = current.start + (ratio * current.span);
        const span = Math.min(Math.max(current.span * Math.exp(event.deltaY * 0.002), minTimelineSpan), daySeconds);

        return clampView(anchor - (ratio * span), span);
      });
    };

    track.addEventListener('wheel', listener, {
      passive: false,
    });

    return () => {
      track.removeEventListener('wheel', listener);
    };
  }, []);

  /**
   * Used to get the timeline target for a pointer position, snapping to
   * the closest clip on the camera lane being pointed at if one is close
   *
   * @param clientX The pointer `x` position
   * @param element The element being pointed at
   * @returns The timeline target
   */
  const getTarget = (clientX: number, element: EventTarget | null): TimelineTarget | undefined => {
    const track = trackRef.current;

    if (track == null || width === 0) {
      return undefined;
    }

    const rect = track.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), width);
    const time = view.start + ((x / width) * view.span);

    // Find the camera lane being pointed at, if the pointer
    // is over the ruler then the selected camera is used
    const laneCameraId = (element instanceof Element)
      ? element.closest('[data-camera-id]')?.getAttribute('data-camera-id') ?? undefined
      : undefined;

    const targetCameraId = laneCameraId ?? cameraId;
    const clips = (targetCameraId != null)
      ? eventsByCamera.get(targetCameraId)?.flatMap((event) => event.clips) ?? []
      : [];

    // Find the clip closest to the time
    // being pointed at on the lane
    const closest = clips.reduce<{ clip?: TimelineClip; distance: number; }>((result, clip) => {
      const end = clip.start + clip.duration;
      const distance = Math.max(clip.start - time, time - end, 0);

      return (distance < result.distance)
        ? {
            clip: clip,
            distance: distance,
          }
        : result;
    }, {
      distance: Infinity,
    });

    const { clip } = closest;
    const isSnapped = (clip != null && closest.distance <= ((snapDistance / width) * view.span));

    const snappedTime = (isSnapped === true)
      ? Math.min(Math.max(time, clip.start), clip.start + clip.duration - 0.1)
      : time;

    return {
      x: (isSnapped === true) ? toX(snappedTime) : x,
      time: snappedTime,
      cameraId: laneCameraId,
      clip: (isSnapped === true) ? clip : undefined,
    };
  };

  /**
   * Used to handle the pointer being pressed on the timeline, dragging
   * pans the timeline and clicking plays from the time clicked
   *
   * @param event The pointer event
   */
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) {
      return;
    }

    const startX = event.clientX;
    const startView = view;

    let hasMoved = false;

    const handleMove = (moveEvent: globalThis.PointerEvent): void => {
      const deltaX = moveEvent.clientX - startX;

      // Only start dragging once the pointer has moved
      // a few pixels so small movements still count as a click
      if (hasMoved === false && Math.abs(deltaX) > 3) {
        hasMoved = true;
        setIsDragging(true);
        setIsFollowing(false);
        setHover(undefined);
      }

      if (hasMoved === true && width > 0) {
        setView(clampView(startView.start - ((deltaX / width) * startView.span), startView.span));
      }
    };

    const handleUp = (upEvent: globalThis.PointerEvent): void => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);

      setIsDragging(false);

      if (hasMoved === true) {
        return;
      }

      const target = getTarget(upEvent.clientX, upEvent.target);

      if (target == null) {
        return;
      }

      // If a different camera lane was clicked then select that camera,
      // otherwise seek to the time on the selected camera
      if (target.cameraId != null && target.cameraId !== cameraId) {
        selectCamera(target.cameraId, target.time);
        return;
      }

      seek(target.time);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  /**
   * Used to zoom the timeline in or out around the
   * playhead, or the centre if it is not visible
   *
   * @param factor The zoom factor, below `1` zooms in
   */
  const zoom = (factor: number): void => {
    const anchor = (isPlayheadVisible === true) ? position : view.start + (view.span / 2);
    const ratio = (anchor - view.start) / view.span;
    const span = view.span * factor;

    setView(clampView(anchor - (ratio * Math.min(Math.max(span, minTimelineSpan), daySeconds)), span));
  };

  /**
   * Used to centre the view on the playhead, keeping
   * the zoom level, and follow it again as it plays
   */
  const goToPlayhead = (): void => {
    setView(clampView(position - (view.span / 2), view.span));
    setIsFollowing(true);
  };

  const hoverCamera = cameras.find((camera) => camera.id === (hover?.cameraId ?? cameraId));
  const showSeconds = (view.span < 3600);

  // Only the playhead time is transitioned, the view is applied in the `calc`
  // so the playhead stays on its time when the timeline is panned or zoomed
  const playheadStyle: CSSProperties & Record<'--playhead-time', number> = {
    // eslint-disable-next-line @typescript-eslint/naming-convention -- CSS custom properties must start with `--`
    '--playhead-time': position,
    'left': `calc(((var(--playhead-time) - ${view.start}) / ${view.span}) * ${width}px)`,
  };

  return (
    <div
      ref={ref}
      className={`${className ?? ''} w-full flex flex-col gap-y-6 border border-solid border-divider rounded-2xl px-5 py-4`}
      style={{
        flexBasis: height,
      }}
    >
      <div className="flex flex-row items-center justify-between gap-x-4">
        <p className="text-content-secondary text-sm font-mono">
          {`${formatTime(view.start, showSeconds)} – ${formatTime(view.start + view.span, showSeconds)}`}
        </p>
        {/* The negative margin stops the round buttons from setting the row height */}
        <div className="flex flex-row items-center gap-x-1 -my-2">
          <IconButton
            label="Go to playhead"
            isDisabled={isPlayheadVisible}
            onClick={goToPlayhead}
          >
            <LocateFixed size={16} />
          </IconButton>
          <IconButton
            label="Zoom out"
            isDisabled={view.span >= daySeconds}
            onClick={() => zoom(2)}
          >
            <ZoomOut size={16} />
          </IconButton>
          <IconButton
            label="Zoom in"
            isDisabled={view.span <= minTimelineSpan}
            onClick={() => zoom(0.5)}
          >
            <ZoomIn size={16} />
          </IconButton>
          <IconButton
            label="Reset zoom to the whole day"
            isDisabled={view.span >= daySeconds}
            onClick={() => setView(fullDayView)}
          >
            <RotateCcw size={16} />
          </IconButton>
        </div>
      </div>
      <div className="flex-1 flex flex-row gap-x-3">
        <div className="w-36 shrink-0 flex flex-col gap-y-1.5">
          <div className="h-6" />
          {
            cameras.map((camera) => {
              const isSelected = (camera.id === cameraId);
              const eventCount = eventsByCamera.get(camera.id)?.length ?? 0;

              return (
                <button
                  key={`label-${camera.id}`}
                  className={`flex-1 min-h-9 flex flex-row items-center gap-x-2 text-sm text-left cursor-pointer ${(isSelected === true) ? 'text-content-primary' : 'text-content-secondary hover:text-content-primary'}`}
                  onClick={() => selectCamera(camera.id)}
                >
                  <span className={`size-2 shrink-0 rounded-full ${(isSelected === true) ? 'bg-accent' : 'bg-disabled'}`} />
                  <span className="flex-1 min-w-0 truncate">
                    {getCameraName(camera)}
                  </span>
                  <span
                    className="shrink-0 text-content-secondary text-xs font-mono"
                    title={`${eventCount} event(s) on this day`}
                  >
                    {eventCount}
                  </span>
                </button>
              );
            })
          }
        </div>
        <div
          ref={trackRef}
          className={`relative flex-1 min-w-0 flex flex-col gap-y-1.5 select-none touch-none ${(isDragging === true) ? 'cursor-grabbing' : 'cursor-pointer'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => {
            if (isDragging === false) {
              setHover(getTarget(event.clientX, event.target));
            }
          }}
          onPointerLeave={() => setHover(undefined)}
        >
          <TimelineRuler
            view={view}
            width={width}
          />
          {
            cameras.map((camera) => {
              const events = eventsByCamera.get(camera.id) ?? noEvents;

              return (
                <TimelineLane
                  key={`lane-${camera.id}`}
                  cameraId={camera.id}
                  events={events}
                  view={view}
                  width={width}
                  isSelected={camera.id === cameraId}
                />
              );
            })
          }
          {
            (hover != null) && (
              <span
                className="absolute top-0 bottom-0 w-px bg-content-secondary pointer-events-none"
                style={{
                  left: hover.x,
                }}
              />
            )
          }
          {
            (isPlayheadVisible === true && width > 0) && (
              <span
                className={`absolute top-0 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-accent pointer-events-none ${(isPlaying === true) ? 'transition-[--playhead-time] duration-100 ease-linear' : ''}`}
                style={playheadStyle}
              >
                <span className="absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-accent" />
              </span>
            )
          }
          {
            (hover != null) && (
              <TimelineTooltip
                target={hover}
                camera={hoverCamera}
                width={width}
              />
            )
          }
        </div>
      </div>
    </div>
  );
};

export default Timeline;
