'use client';

import { FunctionComponent, PointerEvent, ReactElement, useLayoutEffect, useRef, useState } from 'react';
import { CameraItem } from '../';
import { usePlayer } from '../../hooks';
import { BaseProps } from '../../types';
import { moveItem } from '../../helpers';

/**
 * The `CameraList` component props
 */
type Props = BaseProps<HTMLDivElement>;

/**
 * Describes a camera being dragged to a new position
 *
 * - `index` is the position of the camera when the drag started
 * - `targetIndex` is the position the camera will be moved to when dropped
 * - `offset` is the distance, in pixels, the camera has been dragged
 * - `shift` is the distance, in pixels, the other cameras move to make room
 */
interface Drag {
  readonly cameraId: string;
  readonly index: number;
  readonly targetIndex: number;
  readonly offset: number;
  readonly shift: number;
}

/**
 * Used to render the camera list, the cameras can be dragged by their
 * reorder handle to change the order they are listed in, which is
 * also the order of the timeline lanes.
 *
 * While dragging, the camera follows the pointer and the other cameras
 * slide out of the way, the new order is only saved once dropped.
 *
 * @param props The component props
 * @returns The `CameraList` component
 */
const CameraList: FunctionComponent<Props> = ({ ref, className }): ReactElement<Props> => {
  const { cameras, cameraId, selectCamera, renameCamera, reorderCameras } = usePlayer();

  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const focusIdRef = useRef<string | undefined>(undefined);
  const [drag, setDrag] = useState<Drag | undefined>();

  /**
   * Used to keep the focus on the reorder handle of a camera moved with
   * the keyboard, as it can lose focus when the camera moves in the DOM
   */
  useLayoutEffect(() => {
    const focusId = focusIdRef.current;

    if (focusId == null) {
      return;
    }

    focusIdRef.current = undefined;
    itemRefs.current
      .get(focusId)
      ?.querySelector<HTMLElement>('[data-reorder-handle]')
      ?.focus();
  }, [cameras]);

  /**
   * Used to move a camera to a new position
   * in the list and save the new order
   *
   * @param from The current position of the camera
   * @param to The new position of the camera
   */
  const reorder = (from: number, to: number): void => {
    if (from === to) {
      return;
    }

    const cameraIds = moveItem(cameras.map((camera) => camera.id), from, to);

    void (async (): Promise<void> => {
      try {
        await reorderCameras(cameraIds);
      }
      catch (error) {
        console.error('reorder() -> ', error);
      }
    })();
  };

  /**
   * Used to move a camera up or down the
   * list when using the keyboard
   *
   * @param index The current position of the camera
   * @param offset The number of positions to move by
   */
  const handleReorderMove = (index: number, offset: number): void => {
    const targetIndex = Math.min(Math.max(index + offset, 0), cameras.length - 1);

    if (targetIndex !== index) {
      focusIdRef.current = cameras.at(index)?.id;
      reorder(index, targetIndex);
    }
  };

  /**
   * Used to start dragging a camera when its reorder handle is pressed. The
   * position of every camera is measured up front so the camera is moved
   * past another camera once it has been dragged beyond its centre.
   *
   * @param event The pointer event
   * @param index The current position of the camera
   */
  const handleReorderStart = (event: PointerEvent<HTMLButtonElement>, index: number): void => {
    const camera = cameras.at(index);

    if (event.button !== 0 || camera == null) {
      return;
    }

    const rects = cameras.flatMap((item) => {
      const element = itemRefs.current.get(item.id);
      return (element != null) ? [element.getBoundingClientRect()] : [];
    });

    const rect = rects.at(index);
    const firstRect = rects.at(0);
    const lastRect = rects.at(-1);

    if (rects.length !== cameras.length || rect == null || firstRect == null || lastRect == null) {
      return;
    }

    // Stop the text being selected and capture the pointer
    // so the grabbing cursor is kept while dragging
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const startY = event.clientY;
    const centre = rect.top + (rect.height / 2);
    const gap = (rects.length > 1) ? rects[1].top - rects[0].bottom : 0;

    let targetIndex = index;

    const base = {
      cameraId: camera.id,
      index: index,
      shift: rect.height + gap,
    };

    setDrag({
      ...base,
      targetIndex: index,
      offset: 0,
    });

    const handleMove = (moveEvent: globalThis.PointerEvent): void => {
      // Keep the camera within the
      // top and bottom of the list
      const offset = Math.min(Math.max(moveEvent.clientY - startY, firstRect.top - rect.top), lastRect.bottom - rect.bottom);
      const draggedCentre = centre + offset;

      // The new position is the number of other cameras above the camera, a camera below
      // is passed once its centre is reached so the last position can be reached when the
      // camera is held at the bottom of the list, which lines up the two centres
      targetIndex = rects.filter((other, otherIndex) => {
        const otherCentre = other.top + (other.height / 2);
        return (otherIndex < index) ? otherCentre < draggedCentre : (otherIndex > index && otherCentre <= draggedCentre);
      }).length;

      setDrag({
        ...base,
        targetIndex: targetIndex,
        offset: offset,
      });
    };

    const handleEnd = (endEvent: globalThis.PointerEvent): void => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);

      // The drag is cleared in the same render as the cameras are
      // reordered so the cameras do not animate back from their offset
      setDrag(undefined);

      // If the pointer was cancelled, such as the window losing
      // focus, then put the camera back rather than moving it
      if (endEvent.type === 'pointerup') {
        reorder(index, targetIndex);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
  };

  /**
   * Used to get the distance, in pixels, a camera is moved while
   * another camera is being dragged, the camera being dragged follows
   * the pointer and the cameras it has passed move to make room
   *
   * @param index The position of the camera
   * @returns The distance in pixels
   */
  const getOffset = (index: number): number => {
    if (drag == null) {
      return 0;
    }

    if (index === drag.index) {
      return drag.offset;
    }

    if (index > drag.index && index <= drag.targetIndex) {
      return -drag.shift;
    }

    if (index < drag.index && index >= drag.targetIndex) {
      return drag.shift;
    }

    return 0;
  };

  return (
    <div
      ref={ref}
      className={`${className ?? ''} flex flex-col gap-y-1 ${(drag != null) ? 'select-none' : ''}`}
    >
      {
        cameras.map((camera, index) => {
          const isReordering = (drag?.cameraId === camera.id);
          const offset = getOffset(index);

          return (
            <div
              key={camera.id}
              ref={(element) => {
                if (element != null) {
                  itemRefs.current.set(camera.id, element);
                }

                return () => {
                  itemRefs.current.delete(camera.id);
                };
              }}
              className={`relative ${(isReordering === true) ? 'z-10' : ''} ${(drag != null && isReordering === false) ? 'transition-transform duration-150 ease-out' : ''}`}
              style={{
                transform: (offset !== 0) ? `translateY(${offset}px)` : undefined,
              }}
            >
              <CameraItem
                camera={camera}
                isSelected={camera.id === cameraId}
                canReorder={cameras.length > 1}
                isReordering={isReordering}
                onSelect={() => selectCamera(camera.id)}
                onRename={(name) => renameCamera(camera.id, name)}
                onReorderStart={(event) => handleReorderStart(event, index)}
                onReorderMove={(moveOffset) => handleReorderMove(index, moveOffset)}
              />
            </div>
          );
        })
      }
    </div>
  );
};

export default CameraList;
