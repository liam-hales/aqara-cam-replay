'use client';

import { FunctionComponent, ReactElement } from 'react';
import { Monitor, Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { SegmentedControl } from './';
import { SegmentedOption } from './common/segmentedControl';
import { Theme } from './types';

/**
 * Defines the options used to pick the theme,
 * in the same order as the `themes` constant
 */
const themeOptions: SegmentedOption<Theme>[] = [
  {
    value: 'system',
    label: <Monitor size={16} />,
    title: 'System theme',
  },
  {
    value: 'light',
    label: <Sun size={16} />,
    title: 'Light theme',
  },
  {
    value: 'dark',
    label: <Moon size={16} />,
    title: 'Dark theme',
  },
];

/**
 * Used to render the theme toggle which allows the user
 * to switch between the `system`, `light` and `dark` themes
 *
 * @returns The `ThemeToggle` component
 */
const ThemeToggle: FunctionComponent = (): ReactElement => {
  const { theme, setTheme } = useTheme();

  return (
    <SegmentedControl
      options={themeOptions}
      value={theme as Theme | undefined}
      onChange={setTheme}
    />
  );
};

export default ThemeToggle;
