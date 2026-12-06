import { useEffect, useRef } from 'react';

export interface Hotkey {
  key: string;
  mod?: boolean;
  shift?: boolean;
  alt?: boolean;
  handler: () => void;
  enabled?: boolean;
  /** Allow the shortcut while an input, textarea or select has focus. */
  allowInInput?: boolean;
}

export function useHotkeys(hotkeys: Hotkey[]): void {
  const latest = useRef(hotkeys);
  latest.current = hotkeys;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;

      for (const hotkey of latest.current) {
        if (hotkey.enabled === false) continue;
        if (hotkey.mod && !mod) continue;
        if (!hotkey.mod && mod) continue;
        if (Boolean(hotkey.shift) !== event.shiftKey) continue;
        if (Boolean(hotkey.alt) !== event.altKey) continue;
        if (event.key.toLowerCase() !== hotkey.key.toLowerCase()) continue;

        if (!hotkey.allowInInput) {
          const target = event.target as HTMLElement | null;
          const tag = target?.tagName?.toLowerCase();
          if (
            tag === 'input' ||
            tag === 'textarea' ||
            tag === 'select' ||
            target?.isContentEditable
          ) {
            continue;
          }
        }

        event.preventDefault();
        hotkey.handler();
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
