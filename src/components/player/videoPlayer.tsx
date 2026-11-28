'use client';

import { FunctionComponent, ReactElement } from 'react';
import { LoaderCircle, VideoOff } from 'lucide-react';
import { usePlayer } from '../../hooks';
import { BaseProps } from '../../types';

/**
 * The `VideoPlayer` component props
 */
type Props = BaseProps;

/**
 * Used to render the two video slots used by the playback engine, only
 * the active slot is visible while the other preloads the next clip
 *
 * @param props The component props
 * @returns The `VideoPlayer` component
 */
const VideoPlayer: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  const {
    events,
    isBuffering,
    isPlaying,
    isLoadingDay,
    activeSlot,
    videoRefs,
    togglePlay,
    handleEnded,
    handleBuffering,
  } = usePlayer();

  return (
    <div className={`${className ?? ''} relative bg-black rounded-2xl overflow-hidden`}>
      {
        ([0, 1] as const).map((slot) => {
          return (
            <video
              key={`video-slot-${slot}`}
              ref={videoRefs[slot]}
              className={`absolute inset-0 size-full object-contain ${(slot === activeSlot) ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              preload="auto"
              playsInline={true}
              onClick={togglePlay}
              onEnded={() => handleEnded(slot)}
              onWaiting={() => handleBuffering(slot, true)}
              onPlaying={() => handleBuffering(slot, false)}
              onSeeked={() => handleBuffering(slot, false)}
            />
          );
        })
      }
      {
        ((isBuffering === true && isPlaying === true) || isLoadingDay === true) && (
          <div className="absolute inset-0 flex flex-row items-center justify-center pointer-events-none">
            <LoaderCircle
              className="text-white/80 animate-spin"
              size={32}
            />
          </div>
        )
      }
      {
        (events.length === 0 && isLoadingDay === false) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-y-3 text-center px-6">
            <VideoOff
              className="text-white/60"
              size={28}
            />
            <p className="text-white/80">
              No events recorded by this camera on this day
            </p>
          </div>
        )
      }
    </div>
  );
};

export default VideoPlayer;
