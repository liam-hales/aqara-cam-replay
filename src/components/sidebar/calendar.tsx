'use client';

import { FunctionComponent, ReactElement, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '../';
import { BaseProps, DaySummary } from '../../types';
import { formatDay, parseDay, toDay } from '../../helpers';

/**
 * The `Calendar` component props
 */
interface Props extends BaseProps {
  readonly days: DaySummary[];
  readonly selectedDay?: string;
  readonly onSelect: (day: string) => void;
}

/**
 * Defines the weekday labels,
 * starting on a Monday
 */
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * Used to render a month calendar which highlights the days that
 * have footage along with the number of events recorded that day
 *
 * @param props The component props
 * @returns The `Calendar` component
 */
const Calendar: FunctionComponent<Props> = ({ className, days, selectedDay, onSelect }): ReactElement<Props> => {
  const [month, setMonth] = useState(() => {
    const day = selectedDay ?? days.at(-1)?.day;

    // If there is no day to show then
    // default to the current month
    if (day == null) {
      const now = new Date();
      return {
        year: now.getFullYear(),
        month: now.getMonth(),
      };
    }

    const { year, month } = parseDay(day);
    return {
      year: year,
      month: month,
    };
  });

  /**
   * Used to show the month of the selected
   * day whenever the selected day changes
   */
  useEffect(() => {
    if (selectedDay == null) {
      return;
    }

    const { year, month } = parseDay(selectedDay);
    setMonth({
      year: year,
      month: month,
    });
  }, [selectedDay]);

  const counts = useMemo(() => {
    return new Map(days.map((day) => [day.day, day.eventCount]));
  }, [days]);

  // Work out which weekday the month starts on, where
  // Monday is `0`, and how many days are in the month
  const firstWeekday = (new Date(Date.UTC(month.year, month.month, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(month.year, month.month + 1, 0)).getUTCDate();

  /**
   * Used to move the calendar
   * forwards or backwards a month
   *
   * @param offset The number of months to move by
   */
  const moveMonth = (offset: number): void => {
    const date = new Date(Date.UTC(month.year, month.month + offset, 1));
    setMonth({
      year: date.getUTCFullYear(),
      month: date.getUTCMonth(),
    });
  };

  return (
    <div className={`${className ?? ''} flex flex-col gap-y-3`}>
      <div className="flex flex-row items-center justify-between">
        <IconButton
          label="Previous month"
          onClick={() => moveMonth(-1)}
        >
          <ChevronLeft size={16} />
        </IconButton>
        <p className="text-content-primary">
          {
            formatDay(
              toDay({
                ...month,
                date: 1,
              }),
              {
                month: 'long',
                year: 'numeric',
              },
            )
          }
        </p>
        <IconButton
          label="Next month"
          onClick={() => moveMonth(1)}
        >
          <ChevronRight size={16} />
        </IconButton>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {
          weekdays.map((weekday, index) => {
            return (
              <span
                key={`weekday-${index}`}
                className="text-content-secondary text-xs font-mono text-center pb-1"
              >
                {weekday}
              </span>
            );
          })
        }
        {
          Array.from({
            length: firstWeekday,
          }).map((_, index) => {
            return (
              <span key={`blank-${index}`} />
            );
          })
        }
        {
          Array.from({
            length: dayCount,
          }).map((_, index) => {
            const date = index + 1;
            const day = toDay({
              ...month,
              date: date,
            });

            const count = counts.get(day);
            const isSelected = (day === selectedDay);
            const hasFootage = (count != null);

            return (
              <button
                key={day}
                className={`
                  h-10 flex flex-col items-center justify-center gap-y-0.5 rounded-lg transition-colors duration-150
                  ${(isSelected === true) ? 'bg-accent text-white cursor-pointer' : ''}
                  ${(isSelected === false && hasFootage === true) ? 'text-content-primary cursor-pointer hover:bg-hover' : ''}
                  ${(hasFootage === false) ? 'text-content-secondary opacity-40 cursor-default' : ''}
                `}
                title={(hasFootage === true) ? `${count} event(s)` : undefined}
                disabled={hasFootage === false}
                onClick={() => onSelect(day)}
              >
                <span className="text-sm leading-none">
                  {date}
                </span>
                {
                  (count != null) && (
                    <span className={`text-[9px] font-mono leading-none ${(isSelected === true) ? 'text-white/80' : 'text-accent'}`}>
                      {count}
                    </span>
                  )
                }
              </button>
            );
          })
        }
      </div>
    </div>
  );
};

export default Calendar;
