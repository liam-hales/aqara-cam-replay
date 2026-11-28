'use client';

import { FunctionComponent, ReactElement } from 'react';
import { Download, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { IconButton, SpeedToggle } from '../';
import { usePlayer } from '../../hooks';
import { BaseProps } from '../../types';
import { formatDay, formatTime, getCameraName } from '../../helpers';

/**
 * The `PlayerControls` component props
 */
type Props = BaseProps;

/**
 * Used to render the player controls, which show the current time and
 * event, and allow the user to control playback and download the event.
 *
 * The controls are overlaid on the video, so they have a blurred
 * background to keep them readable over the footage
 *
 * @param props The component props
 * @returns The `PlayerControls` component
 */
const PlayerControls: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  const {
    cameras,
    cameraId,
    dayData,
    events,
    currentEvent,
    position,
    isPlaying,
    isMuted,
    speed,
    togglePlay,
    nextEvent,
    previousEvent,
    setSpeed,
    toggleMute,
  } = usePlayer();

  const camera = cameras.find((item) => item.id === cameraId);
  const firstClip = currentEvent?.clips.at(0);

  const downloadUrl = (cameraId != null && dayData != null && firstClip != null)
    ? `/api/download/${encodeURIComponent(cameraId)}/${dayData.day}/${firstClip.time}`
    : undefined;

  return (
    <div className={`${className ?? ''} dark grid grid-cols-[1fr_auto_1fr] items-center gap-x-6 bg-black/35 backdrop-blur-sm border border-solid border-white/15 rounded-2xl px-5 py-3`}>
      <div className="flex flex-col gap-y-1 min-w-0">
        <p className="text-content-primary text-2xl font-mono leading-tight">
          {formatTime(position)}
        </p>
        <p className="text-white/60 text-[11px] font-mono truncate">
          {
            [
              (dayData != null) ? formatDay(dayData.day) : undefined,
              getCameraName(camera),
            ]
              .filter((part) => part != null)
              .join(' · ')
          }
        </p>
      </div>
      <div className="flex flex-row items-center gap-x-2">
        <IconButton
          label="Previous event (J)"
          isDisabled={events.length === 0}
          onClick={previousEvent}
        >
          <SkipBack size={18} />
        </IconButton>
        <button
          className="size-12 flex flex-row items-center justify-center rounded-full text-white bg-accent cursor-pointer transition-colors duration-150 hover:bg-accent-hover disabled:bg-disabled disabled:cursor-default"
          title={(isPlaying === true) ? 'Pause (Space)' : 'Play (Space)'}
          aria-label={(isPlaying === true) ? 'Pause' : 'Play'}
          disabled={events.length === 0}
          onClick={togglePlay}
        >
          {
            (isPlaying === true)
              ? (
                  <Pause
                    size={20}
                    fill="currentColor"
                  />
                )
              : (
                  <Play
                    className="ml-0.5"
                    size={20}
                    fill="currentColor"
                  />
                )
          }
        </button>
        <IconButton
          label="Next event (L)"
          isDisabled={events.length === 0}
          onClick={nextEvent}
        >
          <SkipForward size={18} />
        </IconButton>
      </div>
      <div className="flex flex-row items-center justify-end gap-x-2">
        <SpeedToggle
          speed={speed}
          onChange={setSpeed}
        />
        <IconButton
          label={(isMuted === true) ? 'Unmute (M)' : 'Mute (M)'}
          onClick={toggleMute}
        >
          {
            (isMuted === true)
              ? <VolumeX size={18} />
              : <Volume2 size={18} />
          }
        </IconButton>
        {
          (downloadUrl != null)
            ? (
                <a
                  className="size-9 flex flex-row items-center justify-center shrink-0 rounded-full text-content-primary transition-colors duration-150 hover:bg-hover"
                  href={downloadUrl}
                  title="Download event"
                  aria-label="Download event"
                  download={true}
                >
                  <Download size={18} />
                </a>
              )
            : (
                <IconButton
                  label="Download event"
                  isDisabled={true}
                  onClick={() => undefined}
                >
                  <Download size={18} />
                </IconButton>
              )
        }
      </div>
    </div>
  );
};

export default PlayerControls;
