import { FunctionComponent, ReactElement } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BaseProps } from '../../types';

/**
 * The `LinkButton` component props
 */
interface Props extends BaseProps<HTMLAnchorElement> {
  readonly href: string;
  readonly label: string;
}

/**
 * Used to render the round link button in the settings dialog, which
 * opens a page in a new tab so the footage keeps playing, styled the
 * same as the `RunButton` so the rows line up
 *
 * @param props The component props
 * @returns The `LinkButton` component
 */
const LinkButton: FunctionComponent<Props> = ({ ref, className, href, label }): ReactElement<Props> => {
  return (
    <a
      ref={ref}
      className={`
        ${className ?? ''} size-9 shrink-0 flex flex-row items-center justify-center bg-surface-low rounded-full text-content-primary
        outline-none transition-colors duration-150 hover:bg-hover
        focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-accent
      `}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      aria-label={label}
    >
      <ArrowUpRight size={16} />
    </a>
  );
};

export default LinkButton;
