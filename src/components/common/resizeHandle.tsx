'use client';

import { FunctionComponent, PointerEvent, ReactElement, useRef, useState } from 'react';
import { BaseProps } from '../../types';

/**
 * The `ResizeHandle` component props
 */
interface Props extends BaseProps<HTMLDivElement> {
  readonly label: string;
  readonly onResizeStart: () => void;
  readonly onResize: (offset: number) => void;
  readonly onResizeEnd?: () => void;
  readonly onReset?: () => void;
}

/**
 * Describes the handle being pressed
 *
 * - `startY` is the pointer `y` position when the handle was pressed
 * - `hasMoved` is whether the pointer has moved since it was pressed
 */
interface Drag {
  readonly startY: number;
  hasMoved: boolean;
}

/**
 * Used to render a horizontal handle that can be dragged up and down to
 * resize the elements either side of it, double clicking it resets the size.
 *
 * Resizing only starts once the pointer moves, so clicking the handle
 * does not call `onResizeStart` or `onResizeEnd`. The pointer is captured
 * while dragging so the resize cursor is kept and the elements under the
 * pointer do not receive any hover events.
 *
 * @param props The component props
 * @returns The `ResizeHandle` component
 */
const ResizeHandle: FunctionComponent<Props> = (props): ReactElement<Props> => {
  const { ref, className, label, onResizeStart, onResize, onResizeEnd, onReset } = props;

  const dragRef = useRef<Drag | undefined>(undefined);
  const [isPressed, setIsPressed] = useState<boolean>(false);

  /**
   * Used to capture the pointer when
   * the handle is pressed
   *
   * @param event The pointer event
   */
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      startY: event.clientY,
      hasMoved: false,
    };

    setIsPressed(true);
  };

  /**
   * Used to resize as the pointer is moved, starting
   * the resize the first time the pointer moves
   *
   * @param event The pointer event
   */
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;

    if (drag == null) {
      return;
    }

    const offset = event.clientY - drag.startY;

    if (drag.hasMoved === false) {
      if (offset === 0) {
        return;
      }

      drag.hasMoved = true;
      onResizeStart();
    }

    onResize(offset);
  };

  /**
   * Used to stop resizing once the pointer is released,
   * which also handles the pointer being cancelled
   */
  const handleLostPointerCapture = (): void => {
    const drag = dragRef.current;

    if (drag == null) {
      return;
    }

    dragRef.current = undefined;
    setIsPressed(false);

    if (drag.hasMoved === true) {
      onResizeEnd?.();
    }
  };

  return (
    <div
      ref={ref}
      className={`${className ?? ''} group h-3 shrink-0 flex flex-row items-center justify-center cursor-row-resize select-none touch-none`}
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      title={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onLostPointerCapture={handleLostPointerCapture}
      onDoubleClick={onReset}
    >
      <span className={`w-12 h-1 rounded-full transition-colors duration-150 ${(isPressed === true) ? 'bg-accent' : 'bg-outline group-hover:bg-content-secondary'}`} />
    </div>
  );
};

export default ResizeHandle;
