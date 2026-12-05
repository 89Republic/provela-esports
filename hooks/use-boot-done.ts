'use client';

import { useEffect, useState } from 'react';
import { BOOT_DONE_EVENT, BOOT_KEY } from '@/components/boot-sequence';

/** Longest the boot overlay can last, plus a margin, in case its signal never arrives. */
const FALLBACK_MS = 2000;

/**
 * False while the first-visit boot overlay covers the page, true once it starts to clear,
 * and true from the start on every later page of the visit. Entrances above the fold wait
 * for it, so they play in view instead of behind the overlay.
 */
export function useBootDone(): boolean {
  const [done, setDone] = useState(false);

  useEffect(() => {
    let played = true;
    try {
      played = Boolean(sessionStorage.getItem(BOOT_KEY));
    } catch {
      // Storage is blocked, so the overlay cannot have been skipped on purpose: don't wait.
    }
    if (played) {
      setDone(true);
      return;
    }

    const finish = () => setDone(true);
    window.addEventListener(BOOT_DONE_EVENT, finish, { once: true });
    const fallback = setTimeout(finish, FALLBACK_MS);
    return () => {
      window.removeEventListener(BOOT_DONE_EVENT, finish);
      clearTimeout(fallback);
    };
  }, []);

  return done;
}
