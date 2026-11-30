import { FunctionComponent, ReactElement } from 'react';
import { LoaderCircle, Play } from 'lucide-react';
import { BaseProps } from '../../types';

/**
 * The `RunButton` component props
 */
interface Props extends BaseProps<HTMLButtonElement> {
  readonly label: string;
  readonly isRunning: boolean;
  readonly isDisabled?: boolean;
  readonly onClick: () => void;
}

/**
 * Used to render the round play button in the settings dialog, which
 * runs a cron job straight away, the play icon is swapped for a
 * spinning loader while the job is running
 *
 * _Note — Uses `aria-disabled` rather than `disabled` as a disabled
 * button loses focus, which sends the focus back to the start of the dialog_
 *
 * @param props The component props
 * @returns The `RunButton` component
 */
const RunButton: FunctionComponent<Props> = ({ ref, className, label, isRunning, isDisabled = false, onClick }): ReactElement<Props> => {
  const isInactive = (isRunning === true || isDisabled === true);
  const title = (isRunning === true) ? 'Running' : label;

  /**
   * Used to run the job when the button is
   * clicked, unless it is running or disabled
   */
  const handleClick = (): void => {
    if (isInactive === false) {
      onClick();
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`
        ${className ?? ''} size-9 shrink-0 flex flex-row items-center justify-center bg-surface-low rounded-full text-content-primary
        cursor-pointer outline-none transition-[background-color,color,opacity] duration-150 hover:bg-hover
        focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-accent
        aria-disabled:cursor-default aria-disabled:hover:bg-surface-low
        ${(isDisabled === true) ? 'opacity-50' : ''}
      `}
      title={title}
      aria-label={title}
      aria-disabled={isInactive}
      onClick={handleClick}
    >
      {
        (isRunning === true)
          ? (
              <LoaderCircle
                className="text-content-secondary animate-spin"
                size={16}
              />
            )
          : (
              <Play
                className="translate-x-px"
                size={14}
                fill="currentColor"
              />
            )
      }
    </button>
  );
};

export default RunButton;
