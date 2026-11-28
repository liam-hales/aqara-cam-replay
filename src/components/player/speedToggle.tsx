import { FunctionComponent, ReactElement } from 'react';
import { BaseProps, Speed } from '../../types';
import { speeds } from '../../constants';

/**
 * The `SpeedToggle` component props
 */
interface Props extends BaseProps {
  readonly speed: Speed;
  readonly onChange: (speed: Speed) => void;
}

/**
 * Defines the map between the
 * speed and the offset class
 */
const offsetMap: Record<Speed, string> = {
  1: 'translate-x-0',
  2: 'translate-x-10',
  4: 'translate-x-20',
  6: 'translate-x-30',
};

/**
 * Used to render the playback speed toggle, shaped like the `ThemeToggle`
 * component but translucent so it sits lightly over the video
 *
 * @param props The component props
 * @returns The `SpeedToggle` component
 */
const SpeedToggle: FunctionComponent<Props> = ({ className, speed, onChange }): ReactElement<Props> => {
  return (
    <div className={`${className ?? ''} relative flex flex-row items-center gap-x-1 bg-white/10 p-1 rounded-full`}>
      <span className={`absolute h-7 w-9 rounded-full bg-white/15 transition-transform duration-200 ease-out ${offsetMap[speed]}`} />
      {
        speeds.map((value) => {
          return (
            <button
              key={value}
              className={`
                relative z-10 h-7 w-9 text-xs font-mono cursor-pointer
                ${(speed === value) ? 'text-content-primary' : 'text-content-secondary'}
              `}
              title={`${value}x speed`}
              onClick={() => onChange(value)}
            >
              {`${value}x`}
            </button>
          );
        })
      }
    </div>
  );
};

export default SpeedToggle;
