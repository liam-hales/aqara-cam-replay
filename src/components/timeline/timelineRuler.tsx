import { FunctionComponent, ReactElement, memo } from 'react';
import { BaseProps } from '../../types';
import { TimelineView } from '../types';
import { formatTime } from '../../helpers';

/**
 * The `TimelineRuler` component props
 */
interface Props extends BaseProps {
  readonly view: TimelineView;
  readonly width: number;
}

/**
 * Defines the possible intervals, in seconds,
 * between each tick on the timeline ruler
 */
const steps = [1, 5, 10, 30, 60, 300, 600, 900, 1800, 3600, 7200, 10800, 21600];

/**
 * Used to render the timeline ruler, which shows the time of day
 * with the tick interval adjusted to suit the zoom level
 *
 * @param props The component props
 * @returns The `TimelineRuler` component
 */
const TimelineRuler: FunctionComponent<Props> = ({ className, view, width }): ReactElement<Props> => {
  const { start, span } = view;

  // Find the smallest step that leaves enough
  // room between each tick for the labels
  const step = steps.find((value) => ((value / span) * width) >= 72) ?? steps[steps.length - 1];
  const first = Math.ceil(start / step) * step;

  const ticks = Array
    .from({
      length: Math.floor((start + span - first) / step) + 1,
    })
    .map((_, index) => first + (index * step));

  return (
    <div className={`${className ?? ''} relative h-6 overflow-hidden`}>
      {
        (width > 0) && ticks.map((tick) => {
          return (
            <div
              key={`tick-${tick}`}
              className="absolute top-0 h-full flex flex-row items-start gap-x-1"
              style={{
                left: ((tick - start) / span) * width,
              }}
            >
              <span className="w-px h-full bg-outline" />
              <span className="text-content-secondary text-[10px] font-mono leading-none">
                {formatTime(tick, step < 60)}
              </span>
            </div>
          );
        })
      }
    </div>
  );
};

export default memo(TimelineRuler);
