'use client';

// ua: хук для обробки глобал клавіатурних комбінацій пошуку

import { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';

// ua: обробка клавіш: Ctrl + K / Cmd + K і Esc
export function useSearchShortcut(
  isOpen: boolean,
  setIsOpen: Dispatch<SetStateAction<boolean>>,
) {
  useEffect(() => {
    // ua: перевірка, чи користувач зараз вводить текст
    const isTyping = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) {
        return false;
      }

      return Boolean(
        target.closest(
          'input, textarea, select, [contenteditable="true"], [role="textbox"], .ProseMirror',
        ),
      );
    };

    // ua: обробка клавіатурних комбінацій
    const handleKeyDown = (event: KeyboardEvent) => {
      // ua: закриття палітри клавішею Escape
      if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        setIsOpen(false);
        return;
      }

      // ua: перевірка Ctrl + K або Cmd + K
      const isSearchShortcut =
        typeof event.key === 'string' &&
        event.key.toLowerCase() === 'k' &&
        (event.ctrlKey || event.metaKey);

      if (!isSearchShortcut) {
        return;
      }

      // ua: повторне натискання закриває відкриту палітру
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
        return;
      }

      // ua: не перехоплюємо комбінацію під час введення тексту
      if (isTyping(event.target)) {
        return;
      }

      event.preventDefault();
      setIsOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);

    // ua: очищення обробника
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);
}
