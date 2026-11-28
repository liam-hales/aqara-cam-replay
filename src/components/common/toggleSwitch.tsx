import { FunctionComponent, ReactElement } from 'react';
import { Switch } from '@headlessui/react';
import { BaseProps } from '../../types';

/**
 * The `ToggleSwitch` component props
 *
 * - `label` is only needed when the switch is not inside a Headless UI `Field`
 */
interface Props extends BaseProps<HTMLButtonElement> {
  readonly label?: string;
  readonly isChecked: boolean;
  readonly isDisabled?: boolean;
  readonly onChange: (isChecked: boolean) => void;
}

/**
 * Used to render an on and off switch, Headless UI handles the keyboard and
 * accessibility attributes and links it to the label of the `Field` it is in
 *
 * @param props The component props
 * @returns The `ToggleSwitch` component
 */
const ToggleSwitch: FunctionComponent<Props> = ({ ref, className, label, isChecked, isDisabled = false, onChange }): ReactElement<Props> => {
  return (
    <Switch
      ref={ref}
      className={`
        ${className ?? ''} group h-6 w-10 shrink-0 flex flex-row items-center bg-surface-low p-0.5 rounded-full cursor-pointer outline-none
        transition-colors duration-200 data-checked:bg-accent data-disabled:opacity-50 data-disabled:cursor-default
        data-focus:outline-2 data-focus:outline-offset-2 data-focus:outline-solid data-focus:outline-accent
      `}
      aria-label={label}
      checked={isChecked}
      disabled={isDisabled}
      onChange={onChange}
    >
      <span className="size-5 rounded-full bg-base shadow-sm transition-transform duration-200 ease-out group-data-checked:translate-x-4" />
    </Switch>
  );
};

export default ToggleSwitch;
