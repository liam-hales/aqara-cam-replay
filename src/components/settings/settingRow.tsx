import { FunctionComponent, ReactElement, ReactNode } from 'react';
import { Description, Field, Label } from '@headlessui/react';
import { BaseProps } from '../../types';

/**
 * The `SettingRow` component props
 */
interface Props extends BaseProps<HTMLDivElement> {
  readonly label: string;
  readonly description?: string;
  readonly isDisabled?: boolean;
  readonly children: ReactNode;
}

/**
 * Used to render a single row in the settings dialog, with the label
 * and description on the left and the control used to change it on
 * the right.
 *
 * The row is a Headless UI `Field` so the label and description are
 * linked to the Headless UI control inside it, such as a `Switch`
 * or `RadioGroup`, and clicking the label focuses or toggles it
 *
 * @param props The component props
 * @returns The `SettingRow` component
 */
const SettingRow: FunctionComponent<Props> = ({ ref, className, label, description, isDisabled = false, children }): ReactElement<Props> => {
  return (
    <Field
      ref={ref}
      className={`${className ?? ''} min-h-9 flex flex-row items-center justify-between gap-x-6 py-4`}
      disabled={isDisabled}
    >
      <div className="min-w-0 flex flex-col gap-y-0.5">
        <Label className="text-content-primary text-sm transition-opacity duration-150 data-disabled:opacity-50">
          {label}
        </Label>
        {
          (description != null) && (
            <Description className="text-content-secondary text-[11px] font-mono transition-opacity duration-150 data-disabled:opacity-50">
              {description}
            </Description>
          )
        }
      </div>
      {children}
    </Field>
  );
};

export default SettingRow;
