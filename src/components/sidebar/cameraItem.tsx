'use client';

import { FunctionComponent, KeyboardEvent, PointerEvent, ReactElement, useState } from 'react';
import { GripVertical, Pencil } from 'lucide-react';
import { BaseProps, Camera } from '../../types';
import { getCameraName } from '../../helpers';

/**
 * The `CameraItem` component props
 *
 * - `canReorder` is whether the reorder handle is shown
 * - `isReordering` is whether the camera is being dragged to a new position
 * - `onReorderStart` is called when the reorder handle is pressed
 * - `onReorderMove` is called with `-1` or `1` when the reorder
 * handle is focused and the up or down arrow key is pressed
 */
interface Props extends BaseProps {
  readonly camera: Camera;
  readonly isSelected: boolean;
  readonly canReorder: boolean;
  readonly isReordering: boolean;
  readonly onSelect: () => void;
  readonly onRename: (name: string) => Promise<void>;
  readonly onReorderStart: (event: PointerEvent<HTMLButtonElement>) => void;
  readonly onReorderMove: (offset: number) => void;
}

/**
 * Used to render a single camera in the camera list, which
 * can be selected, renamed inline and dragged to reorder it
 *
 * @param props The component props
 * @returns The `CameraItem` component
 */
const CameraItem: FunctionComponent<Props> = (props): ReactElement<Props> => {
  const {
    className,
    camera,
    isSelected,
    canReorder,
    isReordering,
    onSelect,
    onRename,
    onReorderStart,
    onReorderMove,
  } = props;

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');

  /**
   * Used to start editing the camera name,
   * pre-filling the input with the current name
   */
  const startEditing = (): void => {
    setValue(camera.name ?? '');
    setIsEditing(true);
  };

  /**
   * Used to save the new camera name
   * and stop editing the name
   */
  const save = async (): Promise<void> => {
    setIsEditing(false);

    // Only rename the camera if
    // the name has changed
    if (value.trim() !== (camera.name ?? '')) {
      await onRename(value);
    }
  };

  /**
   * Used to handle the input key presses to save
   * the name on `Enter` and cancel on `Escape`
   *
   * @param event The keyboard event
   */
  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>): Promise<void> => {
    if (event.key === 'Enter') {
      await save();
    }

    if (event.key === 'Escape') {
      setIsEditing(false);
    }
  };

  /**
   * Used to handle the reorder handle key presses to
   * move the camera up or down the list with the arrow keys
   *
   * @param event The keyboard event
   */
  const handleReorderKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
      return;
    }

    // Stop the key press reaching the keyboard shortcuts, which
    // use the arrow keys to select the previous or next camera
    event.preventDefault();
    event.stopPropagation();

    onReorderMove((event.key === 'ArrowUp') ? -1 : 1);
  };

  const selectedClassName = (isSelected === true) ? 'bg-surface-low' : 'hover:bg-hover';

  return (
    <div className={`
      ${className ?? ''} group w-full flex flex-row items-center gap-x-2 rounded-xl pr-2 transition-[background-color,box-shadow] duration-150
      ${(isReordering === true) ? 'bg-surface-high shadow-lg ring-1 ring-outline' : selectedClassName}
    `}
    >
      {
        (isEditing === true)
          ? (
              <div className="w-full flex flex-row items-center gap-x-3 pl-3 py-2">
                <span className="size-2 shrink-0 rounded-full bg-accent" />
                <input
                  className="w-full min-w-0 text-content-primary bg-base border border-solid border-accent rounded-lg outline-none px-2 py-1"
                  value={value}
                  maxLength={64}
                  placeholder={getCameraName({
                    id: camera.id,
                    name: null,
                  })}
                  autoFocus={true}
                  onChange={(event) => setValue(event.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={save}
                />
              </div>
            )
          : (
              <>
                <button
                  className="flex-1 min-w-0 flex flex-row items-center gap-x-3 text-left cursor-pointer pl-3 py-2.5"
                  onClick={onSelect}
                >
                  <span className={`size-2 shrink-0 rounded-full ${(isSelected === true) ? 'bg-accent' : 'bg-disabled'}`} />
                  <span className="flex-1 min-w-0 flex flex-col">
                    <span className="text-content-primary truncate">
                      {getCameraName(camera)}
                    </span>
                    <span className="text-content-secondary text-[10px] font-mono truncate">
                      {camera.id}
                    </span>
                  </span>
                </button>
                <button
                  className="size-7 flex flex-row items-center justify-center shrink-0 rounded-full text-content-secondary cursor-pointer opacity-0 group-hover:opacity-100 hover:text-content-primary focus:opacity-100"
                  title="Rename camera"
                  aria-label="Rename camera"
                  onClick={startEditing}
                >
                  <Pencil size={14} />
                </button>
                {
                  (canReorder === true) && (
                    <button
                      className={`
                        size-7 -ml-1.5 flex flex-row items-center justify-center shrink-0 rounded-full touch-none hover:text-content-primary
                        ${(isReordering === true) ? 'text-content-primary cursor-grabbing' : 'text-content-secondary cursor-grab opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}
                      `}
                      title="Drag to reorder"
                      aria-label="Reorder camera, use the up and down arrow keys to move it"
                      data-reorder-handle={true}
                      onPointerDown={onReorderStart}
                      onKeyDown={handleReorderKeyDown}
                    >
                      <GripVertical size={14} />
                    </button>
                  )
                }
              </>
            )
      }
    </div>
  );
};

export default CameraItem;
