'use client';

import { FunctionComponent, ReactElement } from 'react';
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { DownloadButton, IconButton, SpeedToggle } from '../';
import { useDownloads, usePlayer } from '../../hooks';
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
 * background to keep them readable over the footage. While the current
 * event is downloading the `data-downloading` attribute is set, so the
 * controls can be kept visible to show the download progress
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

  const { downloads, startDownload, cancelDownload } = useDownloads();

  const camera = cameras.find((item) => item.id === cameraId);
  const firstClip = currentEvent?.clips.at(0);

  const downloadUrl = (cameraId != null && dayData != null && firstClip != null)
    ? `/api/download/${encodeURIComponent(cameraId)}/${dayData.day}/${firstClip.time}`
    : undefined;

  const download = (downloadUrl != null)
    ? downloads.get(downloadUrl)
    : undefined;

  return (
    <div
      className={`${className ?? ''} dark grid grid-cols-[1fr_auto_1fr] items-center gap-x-6 bg-black/35 backdrop-blur-sm border border-solid border-white/15 rounded-2xl px-5 py-3`}
      data-downloading={(download != null) ? true : undefined}
    >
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
        <DownloadButton
          state={download}
          isDisabled={downloadUrl == null}
          onDownload={() => downloadUrl != null && startDownload(downloadUrl)}
          onCancel={() => downloadUrl != null && cancelDownload(downloadUrl)}
        />
      </div>
    </div>
  );
};

export default PlayerControls;
