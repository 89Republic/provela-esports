'use client';

import { useEffect, useState, type ComponentProps } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { useBootDone } from '@/hooks/use-boot-done';

/** How long after the page opens an entrance still counts as part of the opening. */
const OPENING_MS = 400;

/**
 * A front-page block arriving. It is the site's Reveal, held back until the first-visit
 * boot overlay clears, so nothing plays its entrance behind the overlay.
 *
 * Blocks on screen when the page opens arrive in reading order, top to bottom, each with
 * its `openingDelay`. A block scrolled to later arrives at once (after its plain `delay`),
 * so nothing down the page ever waits on a sequence that already played.
 */
export function Entrance({
  openingDelay,
  delay = 0,
  ...props
}: Omit<ComponentProps<typeof Reveal>, 'hold'> & { openingDelay?: number }) {
  const bootDone = useBootDone();
  const [opening, setOpening] = useState(true);

  useEffect(() => {
    if (!bootDone) return;
    const id = setTimeout(() => setOpening(false), OPENING_MS);
    return () => clearTimeout(id);
  }, [bootDone]);

  return <Reveal {...props} delay={opening && openingDelay !== undefined ? openingDelay : delay} hold={!bootDone} />;
}
