'use client';

import { FunctionComponent, ReactElement } from 'react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Settings } from 'lucide-react';
import { IconButton, ThemeToggle } from './';
import { BaseProps } from '../types';

/**
 * The `SettingsMenu` component props
 */
type Props = BaseProps;

/**
 * Used to render the settings button, which opens a small
 * menu containing the app settings such as the theme
 *
 * Headless UI handles closing the menu when clicking
 * outside of it or when pressing the escape key
 *
 * @param props The component props
 * @returns The `SettingsMenu` component
 */
const SettingsMenu: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  return (
    <Popover className={className}>
      <PopoverButton
        as={IconButton}
        label="Settings"
      >
        <Settings size={16} />
      </PopoverButton>
      <PopoverPanel
        className="z-30 flex flex-col gap-y-2 bg-base border border-solid border-outline rounded-xl shadow-sm [--anchor-gap:8px] p-3 transition ease-out duration-100 data-closed:-translate-y-2 data-closed:opacity-0"
        transition={true}
        anchor="bottom end"
      >
        <div className="flex flex-row items-center justify-between gap-x-6">
          <span className="text-content-secondary text-xs font-mono">
            Theme
          </span>
          <ThemeToggle />
        </div>
      </PopoverPanel>
    </Popover>
  );
};

export default SettingsMenu;
