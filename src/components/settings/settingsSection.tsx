import { FunctionComponent, ReactElement, ReactNode } from 'react';
import { Fieldset, Legend } from '@headlessui/react';
import { BaseProps } from '../../types';

/**
 * The `SettingsSection` component props
 */
interface Props extends BaseProps<HTMLFieldSetElement> {
  readonly title: string;
  readonly children: ReactNode;
}

/**
 * Used to render a group of related settings in the settings dialog,
 * using a Headless UI `Fieldset` and `Legend`, with each setting
 * split from the next with a divider
 *
 * @param props The component props
 * @returns The `SettingsSection` component
 */
const SettingsSection: FunctionComponent<Props> = ({ ref, className, title, children }): ReactElement<Props> => {
  return (
    <Fieldset
      ref={ref}
      className={`${className ?? ''} flex flex-col pt-6 pb-2`}
    >
      <Legend className="text-content-secondary text-xs font-mono pb-2">
        {title}
      </Legend>
      <div className="flex flex-col divide-y divide-solid divide-outline">
        {children}
      </div>
    </Fieldset>
  );
};

export default SettingsSection;
