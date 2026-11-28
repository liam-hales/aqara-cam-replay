'use client';

import { FunctionComponent, ReactElement, ReactNode, useEffect, useState } from 'react';
import { BaseProps } from '../../types';
import { Check, LoaderCircle, X } from 'lucide-react';
import { LoaderStatus } from '../types';

/**
 * The `Loader` component props
 */
interface Props extends BaseProps {
  readonly status: LoaderStatus;
  readonly iconSize?: number;
  readonly children: ReactNode | ReactNode[];
}

/**
 * Used to render a status icon
 * followed by some text
 *
 * @param props The component props
 * @returns The `Loader` component
 */
const Loader: FunctionComponent<Props> = ({ className, status, iconSize = 14, children }): ReactElement<Props> => {
  const [textIndex, setTextIndex] = useState<number>(0);
  const [texts] = useState<ReactNode[]>(() => {
    // If the `children` is not an array then
    // there is no text array to shuffle
    if (Array.isArray(children) === false) {
      return [children];
    }

    // Shuffle the `children` by giving each one a random sort value
    // to sort by so the texts play through in a random order
    return children
      .map((child) => {
        return {
          child: child,
          sortValue: Math.random(),
        };
      })
      .sort((first, second) => first.sortValue - second.sortValue)
      .map((value) => value.child);
  });

  /**
   * Used to cycle through the `texts`
   * array every 3 seconds
   */
  useEffect(() => {
    // If there is only one text in the array then
    // skip the logic to set the index state
    if (texts.length <= 1) {
      return;
    }

    // Create an interval to increment the
    // text index every 2.5 seconds
    const interval = setInterval(() => {
      setTextIndex((current) => (current + 1) % texts.length);
    }, 2500);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <div className={`${className ?? ''} flex flex-row items-center gap-x-2`}>
      {
        (status === 'loading') && (
          <LoaderCircle
            className="text-content-secondary animate-spin"
            size={iconSize}
          />
        )
      }
      {
        (status === 'success') && (
          <Check
            className="text-green-600"
            size={iconSize}
          />
        )
      }
      {
        (status === 'error') && (
          <X
            className="text-red-600"
            size={iconSize}
          />
        )
      }
      {
        (typeof texts[textIndex] === 'string')
          ? (
              <p className="text-content-secondary text-sm pt-0.5">
                {texts[textIndex]}
              </p>
            )
          : texts[textIndex]
      }
    </div>
  );
};

export default Loader;
