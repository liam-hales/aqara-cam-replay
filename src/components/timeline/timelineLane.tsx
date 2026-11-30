import { FunctionComponent, ReactElement, memo } from 'react';
import { BaseProps, TimelineEvent } from '../../types';
import { TimelineView } from '../types';

/**
 * The `TimelineLane` component props
 */
interface Props extends BaseProps {
  readonly cameraId: string;
  readonly events: TimelineEvent[];
  readonly view: TimelineView;
  readonly width: number;
  readonly isSelected: boolean;
}

/**
 * Used to render the events for a single camera on the timeline. Each event
 * is shown as a single rounded band with each of its clips drawn inside, so
 * an event reads as one shape and any gaps in the footage within it are
 * visible when zoomed in.
 *
 * Uses `memo` so the lane is not re-rendered as the playhead moves.
 *
 * @param props The component props
 * @returns The `TimelineLane` component
 */
const TimelineLane: FunctionComponent<Props> = (props): ReactElement<Props> => {
  const { className, cameraId, events, view, width, isSelected } = props;
  const { start, span } = view;

  /**
   * Used to convert a number of seconds
   * into the day into an `x` position
   *
   * @param time The number of seconds into the day
   * @returns The `x` position in pixels
   */
  const toX = (time: number): number => ((time - start) / span) * width;

  const visibleEvents = events.filter((event) => event.end >= start && event.start <= (start + span));

  return (
    <div
      className={`${className ?? ''} relative flex-1 min-h-9 rounded-lg bg-surface-low overflow-hidden`}
      data-camera-id={cameraId}
    >
      {
        visibleEvents.map((event) => {
          const left = toX(event.start);

          return (
            <div
              key={event.id}
              className={`absolute inset-y-1.5 rounded-sm overflow-hidden pointer-events-none ${(isSelected === true) ? 'bg-accent/30' : 'bg-content-secondary/20'}`}
              style={{
                left: left,
                width: Math.max(toX(event.end) - left, 3),
              }}
            >
              {
                event.clips.map((clip) => {
                  return (
                    <div
                      key={clip.id}
                      className={`absolute inset-y-0 ${(isSelected === true) ? 'bg-accent' : 'bg-content-secondary/70'}`}
                      style={{
                        left: toX(clip.start) - left,
                        width: Math.max(toX(clip.start + clip.duration) - toX(clip.start), 2),
                      }}
                    />
                  );
                })
              }
            </div>
          );
        })
      }
    </div>
  );
};

export default memo(TimelineLane);
