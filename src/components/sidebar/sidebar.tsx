'use client';

import { FunctionComponent, ReactElement } from 'react';
import { CameraList, Calendar, Shortcuts } from '../';
import { usePlayer } from '../../hooks';
import { BaseProps } from '../../types';

/**
 * The `Sidebar` component props
 */
type Props = BaseProps;

/**
 * Used to render the sidebar which contains the camera
 * list, the calendar and the keyboard shortcuts
 *
 * @param props The component props
 * @returns The `Sidebar` component
 */
const Sidebar: FunctionComponent<Props> = ({ className }): ReactElement<Props> => {
  const { days, dayData, selectDay } = usePlayer();

  return (
    <aside className={`${className ?? ''} flex flex-col gap-y-3 overflow-y-auto no-scrollbar`}>
      <section className="flex flex-col gap-y-1 border border-solid border-divider rounded-2xl p-2">
        <h2 className="text-content-secondary text-sm px-3 pt-2 pb-1">
          Cameras
        </h2>
        <CameraList />
      </section>
      <section className="border border-solid border-divider rounded-2xl p-3">
        <Calendar
          days={days}
          selectedDay={dayData?.day}
          onSelect={selectDay}
        />
      </section>
      <section className="flex flex-col gap-y-3 border border-solid border-divider rounded-2xl p-4">
        <h2 className="text-content-secondary text-sm">
          Keyboard shortcuts
        </h2>
        <Shortcuts />
      </section>
    </aside>
  );
};

export default Sidebar;
