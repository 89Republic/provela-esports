'use client';

import { useEffect, useState, type ComponentProps } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Reveal } from '@/components/motion/reveal';
import { useBootDone } from '@/hooks/use-boot-done';

/** The site's cinematic ease, as in Reveal. */
const EASE = [0.16, 1, 0.3, 1] as const;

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

/**
 * The lead image settling: it starts a touch large and eases to rest as the page opens.
 * The picture itself is visible from the first paint; only its scale moves.
 */
export function SettleIn({ children, className }: { children: React.ReactNode; className?: string }) {
  const bootDone = useBootDone();
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ scale: 1.06 }}
      animate={{ scale: bootDone || reduced ? 1 : 1.06 }}
      transition={reduced ? { duration: 0 } : { duration: 1.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
