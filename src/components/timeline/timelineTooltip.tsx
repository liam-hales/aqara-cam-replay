import { FunctionComponent, ReactElement } from 'react';
import Image from 'next/image';
import { BaseProps, Camera } from '../../types';
import { TimelineTarget } from '../types';
import { formatTime, getCameraName } from '../../helpers';

/**
 * The `TimelineTooltip` component props
 */
interface Props extends BaseProps {
  readonly target: TimelineTarget;
  readonly camera?: Camera;
  readonly day: string;
  readonly width: number;
}

/**
 * The width, in pixels,
 * of the tooltip
 */
const tooltipWidth = 176;

/**
 * Used to render the tooltip shown when hovering over the timeline,
 * which shows the time and the thumbnail of the clip being hovered
 *
 * @param props The component props
 * @returns The `TimelineTooltip` component
 */
const TimelineTooltip: FunctionComponent<Props> = ({ className, target, camera, day, width }): ReactElement<Props> => {
  const { x, time, clip } = target;
  const left = Math.min(Math.max(x - (tooltipWidth / 2), 0), Math.max(width - tooltipWidth, 0));

  return (
    <div
      className={`${className ?? ''} absolute bottom-full z-20 flex flex-col gap-y-1 bg-base border border-solid border-outline rounded-xl shadow-sm pointer-events-none p-1.5 mb-3`}
      style={{
        left: left,
        width: tooltipWidth,
      }}
    >
      {
        (clip?.hasThumbnail === true && camera != null) && (
          <Image
            className="w-full h-auto bg-black rounded-lg"
            src={`/api/thumbnail/${encodeURIComponent(camera.id)}/${day}/${clip.time}`}
            alt={`Thumbnail for ${formatTime(clip.start)}`}
            width={320}
            height={180}
            unoptimized={true}
          />
        )
      }
      <div className="flex flex-row items-center justify-between gap-x-2 px-1">
        {
          (camera != null) && (
            <span className="text-content-secondary text-xs font-mono truncate">
              {getCameraName(camera)}
            </span>
          )
        }
        <span className="ml-auto text-content-primary text-xs font-mono">
          {formatTime(time)}
        </span>
      </div>
    </div>
  );
};

export default TimelineTooltip;
