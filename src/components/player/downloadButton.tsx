import { FunctionComponent, ReactElement } from 'react';
import { Download, Square, X } from 'lucide-react';
import { IconButton } from '../';
import { BaseProps } from '../../types';
import { DownloadState } from '../types';

/**
 * The `DownloadButton` component props
 */
interface Props extends BaseProps<HTMLButtonElement> {
  readonly state?: DownloadState;
  readonly isDisabled?: boolean;
  readonly onDownload: () => void;
  readonly onCancel: () => void;
}

/**
 * The radius of the progress ring, which sits
 * just inside the edge of the button
 */
const radius = 16;
const circumference = 2 * Math.PI * radius;

/**
 * Used to render the download button, which shows a spinning ring while the
 * server prepares the download and then fills the ring as the file downloads.
 * Clicking the button while it is downloading cancels the download
 *
 * @param props The component props
 * @returns The `DownloadButton` component
 */
const DownloadButton: FunctionComponent<Props> = (props): ReactElement<Props> => {
  const { ref, className, state, isDisabled = false, onDownload, onCancel } = props;
  const isActive = (state?.status === 'preparing' || state?.status === 'downloading');

  // The amount of the ring that is filled, while preparing the
  // download a quarter of the ring is shown spinning instead
  const fill = (state?.status === 'downloading')
    ? state.progress / 100
    : 0.25;

  const label = (() => {
    switch (state?.status) {
      case 'preparing': return 'Preparing download, click to cancel';
      case 'downloading': return `Downloading ${state.progress}%, click to cancel`;
      case 'failed': return 'Download failed, click to retry';
      case undefined: return 'Download event';
    }
  })();

  return (
    <IconButton
      ref={ref}
      className={`${className ?? ''} relative`}
      label={label}
      isDisabled={isDisabled}
      onClick={(isActive === true) ? onCancel : onDownload}
    >
      {
        (isActive === true) && (
          <svg
            className={`absolute inset-0 size-full -rotate-90 ${(state.status === 'preparing') ? 'animate-spin' : ''}`}
            viewBox="0 0 36 36"
            aria-hidden={true}
          >
            <circle
              className="stroke-white/15"
              cx={18}
              cy={18}
              r={radius}
              fill="none"
              strokeWidth={2}
            />
            <circle
              className="stroke-accent transition-[stroke-dashoffset] duration-200"
              cx={18}
              cy={18}
              r={radius}
              fill="none"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - fill)}
            />
          </svg>
        )
      }
      {
        (isActive === true) && (
          <Square
            size={10}
            fill="currentColor"
          />
        )
      }
      {
        (state?.status === 'failed') && (
          <X
            className="text-content-error"
            size={18}
          />
        )
      }
      {
        (state == null) && <Download size={18} />
      }
    </IconButton>
  );
};

export default DownloadButton;
