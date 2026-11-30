'use client';

import { FunctionComponent, ReactElement } from 'react';
import { FolderX, TriangleAlert } from 'lucide-react';
import { Loader } from './';
import { usePlayer } from '../hooks';
import { BaseProps } from '../types';

/**
 * The `EmptyState` component props
 */
type Props = BaseProps;

/**
 * Used to render the empty state shown when there is no footage
 * to play, either because it is still being scanned or none exists
 *
 * @param props The component props
 * @returns The `EmptyState` component
 */
const EmptyState: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  const { status } = usePlayer();
  const error = status.scan.lastRun?.error;

  return (
    <div className={`${className ?? ''} flex flex-col items-center justify-center gap-y-3 border border-solid border-divider rounded-2xl px-6 text-center`}>
      {
        (error != null)
          ? (
              <>
                <TriangleAlert
                  className="text-content-error"
                  size={28}
                />
                <h2 className="text-content-primary text-xl">
                  Unable to read the footage
                </h2>
                <code className="max-w-160 text-content-error text-xs font-mono bg-surface-error border border-solid border-outline-error rounded-lg px-3 py-2">
                  {error}
                </code>
              </>
            )
          : (status.scan.lastRun == null)
              ? (
                  <Loader status="loading">
                    Scanning footage, this can take a few minutes the first time
                  </Loader>
                )
              : (
                  <>
                    <FolderX
                      className="text-content-secondary"
                      size={28}
                    />
                    <h2 className="text-content-primary text-xl">
                      No footage found
                    </h2>
                    <p className="text-content-secondary text-sm">
                      {'Make sure the '}
                      <code className="text-accent text-xs font-mono bg-surface-mid border border-solid border-outline rounded-sm px-1 py-0.5">
                        FOOTAGE_DIR
                      </code>
                      {' environment variable points at the Aqara footage directory.'}
                    </p>
                  </>
                )
      }
    </div>
  );
};

export default EmptyState;
