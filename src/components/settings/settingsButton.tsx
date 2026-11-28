'use client';

import { FunctionComponent, ReactElement, useState } from 'react';
import { Settings } from 'lucide-react';
import { IconButton, SettingsDialog } from '../';
import { BaseProps } from '../../types';

/**
 * The `SettingsButton` component props
 */
type Props = BaseProps<HTMLButtonElement>;

/**
 * Used to render the settings button,
 * which opens the settings dialog
 *
 * @param props The component props
 * @returns The `SettingsButton` component
 */
const SettingsButton: FunctionComponent<Props> = ({ ref, className }): ReactElement<Props> => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <>
      <IconButton
        ref={ref}
        className={className}
        label="Settings"
        onClick={() => setIsOpen(true)}
      >
        <Settings size={16} />
      </IconButton>
      <SettingsDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};

export default SettingsButton;
