import { useEffect, useRef } from 'react';

/**
 * Used to listen for key presses on the window and call the handler for the
 * matching key, ignoring any key presses made while typing in an input or
 * from inside a dialog, so the dialog controls do not also control the player.
 *
 * The handlers are keyed by the lowercase `KeyboardEvent.code`, for example
 * `space`, `keyj` or `arrowleft`, so they work with any keyboard layout.
 *
 * @param handlers The map between the lowercase key code and its handler
 */
const useKeyboardShortcuts = (handlers: Partial<Record<string, () => void>>): void => {
  const handlersRef = useRef(handlers);

  /**
   * Used to keep the handlers ref up to date so the
   * listener always calls the latest handlers
   */
  useEffect(() => {
    handlersRef.current = handlers;
  });

  /**
   * Used to add the `keydown` listener to
   * the window when the component mounts
   */
  useEffect(() => {
    const listener = (event: KeyboardEvent): void => {
      const { target, code, metaKey, ctrlKey, altKey } = event;

      // Ignore any key presses made while typing, from
      // inside a dialog or with a modifier key being held
      if (
        target instanceof HTMLInputElement ||
        (target instanceof Element && target.closest('[role="dialog"]') != null) ||
        metaKey === true ||
        ctrlKey === true ||
        altKey === true
      ) {
        return;
      }

      const handler = handlersRef.current[code.toLowerCase()];

      if (handler != null) {
        event.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, []);
};

export default useKeyboardShortcuts;
