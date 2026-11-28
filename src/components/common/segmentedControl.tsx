import { ReactElement, ReactNode } from 'react';
import { Radio, RadioGroup } from '@headlessui/react';
import { BaseProps } from '../../types';

/**
 * Describes a single option of the `SegmentedControl`
 *
 * - `label` is the text or icon shown for the option
 * - `title` is the tooltip and accessible name, needed when the label is an icon
 */
export interface SegmentedOption<T extends number | string> {
  readonly value: T;
  readonly label: ReactNode;
  readonly title?: string;
}

/**
 * The `SegmentedControl` component props
 *
 * - Generic type `T` for the option values
 */
interface Props<T extends number | string> extends BaseProps<HTMLDivElement> {
  readonly options: readonly SegmentedOption<T>[];
  readonly value?: T;
  readonly isDisabled?: boolean;
  readonly onChange: (value: T) => void;
}

/**
 * Used to render a row of short options where one can be selected, with an
 * indicator that slides between them.
 *
 * Built on the Headless UI `RadioGroup` so the arrow keys move between the
 * options, and it is linked to the label of the `Field` it is in.
 *
 * _Note — Each option is the same width so the indicator can be moved
 * by its index, the `w-9` width plus the `gap-x-1` gap is `2.5rem`_
 *
 * _Note — The disabled style uses the `isDisabled` prop rather than a
 * `data-disabled` variant as Headless UI only sets it on each `Radio`_
 *
 * - Generic type `T` for the option values
 *
 * @param props The component props
 * @returns The `SegmentedControl` component
 */
const SegmentedControl = <T extends number | string>({ ref, className, options, value, isDisabled = false, onChange }: Props<T>): ReactElement<Props<T>> => {
  const index = options.findIndex((option) => option.value === value);

  return (
    <RadioGroup
      ref={ref}
      className={`
        ${className ?? ''} relative shrink-0 flex flex-row items-center gap-x-1 bg-surface-low p-1 rounded-full transition-opacity duration-150
        ${(isDisabled === true) ? 'opacity-50' : ''}
      `}
      value={value}
      disabled={isDisabled}
      onChange={onChange}
    >
      {
        (index !== -1) && (
          <span
            className="absolute h-7 w-9 rounded-full bg-base shadow-sm transition-transform duration-200 ease-out"
            style={
              {
                transform: `translateX(${index * 2.5}rem)`,
              }
            }
          />
        )
      }
      {
        options.map((option) => {
          return (
            <Radio
              key={option.value}
              className={`
                relative z-10 h-7 w-9 flex flex-row items-center justify-center rounded-full text-content-secondary text-xs font-mono
                cursor-pointer outline-none data-checked:text-content-primary data-disabled:cursor-default
                data-focus:outline-2 data-focus:outline-solid data-focus:outline-accent
              `}
              value={option.value}
              title={option.title}
              aria-label={option.title}
            >
              {option.label}
            </Radio>
          );
        })
      }
    </RadioGroup>
  );
};

export default SegmentedControl;
