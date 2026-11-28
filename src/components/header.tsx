'use client';

import { FunctionComponent, ReactElement } from 'react';
import { Loader, SettingsButton } from './';
import { usePlayer } from '../hooks';
import { BaseProps, IndexStatus } from '../types';
import { LoaderStatus } from './types';

/**
 * The `Header` component props
 */
type Props = BaseProps;

/**
 * Describes the indexing status
 * shown under the app name
 */
interface StatusDisplay {
  readonly loaderStatus: LoaderStatus;
  readonly text: string;
}

/**
 * Used to get the loader status and text to show for the indexing
 * status, the footage scan takes priority over the thumbnails
 *
 * @param status The index status
 * @returns The loader status and text
 */
const getStatusDisplay = (status: IndexStatus): StatusDisplay => {
  if (status.isScanning === true) {
    return {
      loaderStatus: 'loading',
      text: 'Indexing footage',
    };
  }

  if (status.isGeneratingThumbnails === true) {
    return {
      loaderStatus: 'loading',
      text: 'Generating thumbnails',
    };
  }

  if (status.error != null) {
    return {
      loaderStatus: 'error',
      text: 'Indexing failed',
    };
  }

  return {
    loaderStatus: 'success',
    text: 'Up to date',
  };
};

/**
 * Used to render the header at the top of the sidebar, which
 * contains the app name, the indexing status and the settings
 *
 * The indexing status sits under the app name
 * so the header fits the width of the sidebar
 *
 * @param props The component props
 * @returns The `Header` component
 */
const Header: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  const { status } = usePlayer();
  const { loaderStatus, text } = getStatusDisplay(status);

  return (
    <header className={`${className ?? ''} flex flex-row items-center justify-between gap-x-3 shrink-0 border border-solid border-divider rounded-2xl py-3 pl-5 pr-2.5`}>
      <div className="min-w-0 flex flex-col gap-y-0.5">
        <h1 className="text-content-primary text-lg truncate">
          Aqara Cam Replay
        </h1>
        {/* The `key` remounts the `Loader` when the text changes as it only reads its text once */}
        <Loader
          key={text}
          status={loaderStatus}
          iconSize={12}
        >
          <span className="text-content-secondary text-[10px] font-mono">
            {text}
          </span>
        </Loader>
      </div>
      <SettingsButton />
    </header>
  );
};

export default Header;
