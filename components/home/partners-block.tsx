'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { focusRingClass, sectionTitleClass } from '@/components/home/styles';
import type { Sponsor } from '@/lib/types';
import { cn } from '@/lib/utils';

/** One logo's share of a full loop, so the pace is the same however many partners there are. */
const SECONDS_PER_LOGO = 7;

/**
 * Partners as a carousel: a centred title, and under it the logos drifting right to left
 * across the page in an endless loop, unboxed, each in an equal slot.
 *
 * There is no control on it. It rests while the pointer is over it, while a finger is on
 * it, and while it has keyboard focus. With reduced motion, or before the page's scripts
 * run, it is the same logos as a still, centred row.
 */
export function PartnersBlock({ partners }: { partners: Sponsor[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const loop = useRef<Animation | null>(null);
  const reduced = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [held, setHeld] = useState(false);

  // The loop is two identical sets side by side, moved left by exactly one set, repeated.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced || typeof track.animate !== 'function') return;
    const animation = track.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], {
      duration: Math.max(partners.length, 2) * SECONDS_PER_LOGO * 1000,
      iterations: Infinity,
      easing: 'linear',
    });
    loop.current = animation;
    setRunning(true);
    return () => {
      animation.cancel();
      loop.current = null;
      setRunning(false);
    };
  }, [reduced, partners.length]);

  useEffect(() => {
    if (!loop.current) return;
    if (held) loop.current.pause();
    else loop.current.play();
  }, [held, running]);

  const logos = (copy: number) => (
    <ul
      key={copy}
      aria-hidden={copy > 0 || undefined}
      className={cn(
        'flex shrink-0 items-center gap-x-8 lg:gap-x-14',
        // While looping, each set is at least as wide as the page's content, and ends in
        // one gap, so the join between the two sets cannot be seen.
        running &&
          'min-w-[calc(100vw-2rem)] justify-around pr-8 sm:min-w-[calc(100vw-3rem)] lg:min-w-[calc(100vw-4rem)] lg:pr-14 xl:min-w-[76rem]',
      )}
    >
      {partners.map((partner) => (
        <li key={partner.id} className="flex h-16 w-30 shrink-0 items-center justify-center lg:h-13 lg:w-33">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={partner.logo}
            alt={copy === 0 ? partner.name : ''}
            loading="lazy"
            className="size-full object-contain opacity-80 transition-opacity duration-300 fine:hover:opacity-100"
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="home-partners" className="text-center">
      <h2 id="home-partners" className={sectionTitleClass}>
        Partners
      </h2>
      <div
        role="group"
        aria-label="Partner logos"
        aria-describedby={running ? 'home-partners-hint' : undefined}
        tabIndex={running ? 0 : undefined}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        className={cn(
          'no-scrollbar mt-5',
          focusRingClass,
          running
            ? 'overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]'
            : 'overflow-x-auto',
        )}
      >
        <div ref={trackRef} className={cn('flex w-max', !running && 'mx-auto')}>
          {logos(0)}
          {running && logos(1)}
        </div>
      </div>
      {running && (
        <p id="home-partners-hint" className="sr-only">
          The logos scroll. They stop while this row has focus or the pointer is over it.
        </p>
      )}
    </section>
  );
}
