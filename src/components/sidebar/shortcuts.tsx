import { FunctionComponent, ReactElement } from 'react';
import { BaseProps } from '../../types';

/**
 * The `Shortcuts` component props
 */
type Props = BaseProps;

/**
 * Defines the keyboard shortcuts
 * and their descriptions
 */
const shortcuts = [
  {
    keys: ['Space'],
    description: 'Play / pause',
  },
  {
    keys: ['←', '→'],
    description: 'Seek 5 seconds',
  },
  {
    keys: ['J', 'L'],
    description: 'Previous / next event',
  },
  {
    keys: ['↑', '↓'],
    description: 'Previous / next camera',
  },
  {
    keys: ['[', ']'],
    description: 'Slower / faster',
  },
  {
    keys: ['M'],
    description: 'Mute / unmute',
  },
];

/**
 * Used to render the list of
 * available keyboard shortcuts
 *
 * @param props The component props
 * @returns The `Shortcuts` component
 */
const Shortcuts: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  return (
    <div className={`${className ?? ''} flex flex-col gap-y-2`}>
      {
        shortcuts.map(({ keys, description }) => {
          return (
            <div
              key={description}
              className="flex flex-row items-center justify-between gap-x-3"
            >
              <span className="text-content-secondary text-sm">
                {description}
              </span>
              <span className="flex flex-row items-center gap-x-1">
                {
                  keys.map((key) => {
                    return (
                      <kbd
                        key={key}
                        className="min-w-6 text-content-primary text-[10px] font-mono text-center bg-surface-mid border border-solid border-outline rounded-sm px-1.5 py-0.5"
                      >
                        {key}
                      </kbd>
                    );
                  })
                }
              </span>
            </div>
          );
        })
      }
    </div>
  );
};

export default Shortcuts;
