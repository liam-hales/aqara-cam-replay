import { FunctionComponent, ReactElement, ReactNode } from 'react';
import { BaseProps } from '../../types';

/**
 * The `IconButton` component props
 */
interface Props extends BaseProps<HTMLButtonElement> {
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly onClick?: () => void;
  readonly children: ReactNode;
}

/**
 * Used to render a round button that
 * contains an icon and has a tooltip label
 *
 * @param props The component props
 * @returns The `IconButton` component
 */
const IconButton: FunctionComponent<Props> = ({ ref, className, label, isDisabled = false, onClick, children }): ReactElement<Props> => {
  return (
    <button
      ref={ref}
      className={`
        ${className ?? ''} size-9 flex flex-row items-center justify-center shrink-0 rounded-full text-content-primary
        cursor-pointer transition-colors duration-150 hover:bg-hover disabled:text-disabled disabled:cursor-default disabled:hover:bg-transparent
      `}
      title={label}
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default IconButton;
