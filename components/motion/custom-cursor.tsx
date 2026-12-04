'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useFinePointer } from '@/hooks/use-fine-pointer';

/** Elements the reticle opens over. Text fields are left out: they keep the native I-beam. */
const TARGETS =
  'a, button, [data-cursor="target"], [role="button"], [role="option"], [role="menuitem"]';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

const morphClass = 'transition-[opacity,scale] duration-[120ms] ease-out';
const cornerClass = 'absolute size-2 border-ion';

/**
 * Mono crosshair dot that opens into a bracket-cornered reticle over interactive
 * elements. Desktop pointers only.
 *
 * The native pointer is hidden while this is on, so the dot must sit exactly on the
 * mouse: its position is written straight from the pointer event, with no easing and
 * no React render in between. Only the dot-to-reticle morph is animated, on
 * opacity and scale, which the compositor handles without layout.
 */
export function CustomCursor() {
  const isAdmin = usePathname().startsWith('/admin');
  const finePointer = useFinePointer();
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const enabled = finePointer && !reducedMotion && !isAdmin;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    let visible = false;
    let active = false;

    const show = (on: boolean) => {
      if (on === visible) return;
      visible = on;
      el.dataset.visible = String(on);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      show(true);
    };

    // Fires only when the element under the pointer changes, so nothing here runs per move.
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !(e.target instanceof Element)) return;
      // An embedded frame swallows pointer events and draws its own pointer.
      if (e.target instanceof HTMLIFrameElement) {
        show(false);
        return;
      }
      const next = e.target.closest(TARGETS) !== null;
      if (next === active) return;
      active = next;
      el.dataset.active = String(next);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') el.dataset.down = 'true';
    };
    const onUp = () => {
      el.dataset.down = 'false';
    };
    const onLeave = () => show(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    root.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      root.removeEventListener('pointerleave', onLeave);
      root.classList.remove('has-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      data-visible="false"
      className="group pointer-events-none fixed left-0 top-0 z-90 opacity-0 will-change-transform data-[visible=true]:opacity-100"
    >
      {/* resting dot */}
      <span
        className={`absolute left-0 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ion shadow-[0_0_0_1px_oklch(0.045_0.012_255/0.55),0_0_12px_oklch(0.84_0.12_218/0.6)] ${morphClass} group-data-[down=true]:scale-75 group-data-[active=true]:scale-0 group-data-[active=true]:opacity-0`}
      />
      {/* reticle over interactive elements */}
      <span
        className={`absolute left-0 top-0 size-[38px] -translate-x-1/2 -translate-y-1/2 scale-50 opacity-0 drop-shadow-[0_0_6px_oklch(0.84_0.12_218/0.55)] ${morphClass} group-data-[active=true]:scale-100 group-data-[active=true]:opacity-100 group-data-[active=true]:group-data-[down=true]:scale-[0.8]`}
      >
        <span className={`${cornerClass} left-0 top-0 border-l border-t`} />
        <span className={`${cornerClass} right-0 top-0 border-r border-t`} />
        <span className={`${cornerClass} bottom-0 left-0 border-b border-l`} />
        <span className={`${cornerClass} bottom-0 right-0 border-b border-r`} />
        <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ion" />
      </span>
    </div>
  );
}
