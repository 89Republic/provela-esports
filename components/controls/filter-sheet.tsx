'use client';

import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { controlOutlineButtonClass, controlPrimaryButtonClass, controlTriggerClass } from './styles';

type FilterSheetProps = {
  /** How many filters are set. The button reads "Filters · 2" and takes the accent border. */
  activeCount: number;
  /** The button that closes the sheet, saying what the filters give ("Show 2 matches"). */
  applyLabel: string;
  onClear: () => void;
  /** The controls, each with `showLabel` so its name sits above it. */
  children: React.ReactNode;
  title?: string;
  /** Stop above the phone tab bar, which stays on screen, as Developer B's More sheet does. */
  aboveTabBar?: boolean;
  className?: string;
};

/**
 * Phone filters: one button that opens a sheet from the bottom of the screen. Filters apply
 * as they are changed, so the page updates behind the sheet and the closing button only has
 * to say how many results are waiting. Built on Radix Dialog, like the site's More sheet.
 */
export function FilterSheet({
  activeCount,
  applyLabel,
  onClear,
  children,
  title = 'Filters',
  aboveTabBar = false,
  className,
}: FilterSheetProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger data-set={activeCount > 0} className={cn(controlTriggerClass, className)}>
        <SlidersHorizontal aria-hidden className="size-4 shrink-0 text-body-copy" />
        <span>
          {title}
          {activeCount > 0 && (
            <>
              <span aria-hidden> · {activeCount}</span>
              <span className="sr-only">, {activeCount} set</span>
            </>
          )}
        </span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          className={cn(
            'fixed inset-x-0 z-50 flex max-h-[85dvh] flex-col border-t border-cold/10 bg-abyss text-cold outline-none duration-200 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom motion-reduce:animate-none',
            aboveTabBar ? 'bottom-[calc(4rem+env(safe-area-inset-bottom))]' : 'bottom-0 pb-[env(safe-area-inset-bottom)]',
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between px-4 pt-2">
            <Dialog.Title className="font-gaming text-2xl font-bold uppercase leading-[30px] tracking-[0.02em] text-cold">
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={`Close ${title.toLowerCase()}`}
              className="flex size-11 items-center justify-center text-steel outline-none transition-colors hover:text-cold focus-visible:text-cold focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-provela"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 pt-2">{children}</div>

          <div className="flex shrink-0 gap-3 px-4 pb-4">
            <button type="button" onClick={onClear} disabled={activeCount === 0} className={controlOutlineButtonClass}>
              Clear
            </button>
            <Dialog.Close className={cn(controlPrimaryButtonClass, 'min-w-0 flex-1')}>{applyLabel}</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
