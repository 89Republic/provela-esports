'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { CalendarDays, ChevronRight, Ellipsis, House, Trophy, Tv, X, type LucideIcon } from 'lucide-react';
import { PHONE_BAR, PHONE_MORE, isActive, visible } from '@/components/site/nav-config';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  '/': House,
  '/matches': CalendarDays,
  '/fcx': Trophy,
  '/streamers': Tv,
};

const itemClass =
  'relative flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium tracking-wide transition-colors';

function ActiveMark() {
  return <span aria-hidden className="absolute inset-x-3 top-0 h-0.5 bg-provela" />;
}

/**
 * Phone navigation (below 768px): Home, Matches, FCX, Creators and a More sheet,
 * replacing the hamburger. It sits above the sheet's overlay so the open sheet
 * reads as part of the bar, as in the prototype.
 */
export function BottomBar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreItems = visible(PHONE_MORE);
  const moreActive = moreItems.some((item) => isActive(pathname, item.href));

  // A route change from inside the sheet closes it.
  useEffect(() => setMoreOpen(false), [pathname]);

  const slots = [{ href: '/', label: 'Home' }, ...visible(PHONE_BAR)];

  return (
    <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-[65] border-t border-cold/10 bg-void/95 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="flex h-16 items-stretch">
          {slots.map((item) => {
            const Icon = ICONS[item.href] ?? House;
            const active = !moreOpen && isActive(pathname, item.href);
            return (
              <li key={item.href} className="flex flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(itemClass, active ? 'text-cold' : 'text-steel hover:text-cold')}
                >
                  {active && <ActiveMark />}
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <Dialog.Trigger
              className={cn(itemClass, moreOpen || moreActive ? 'text-cold' : 'text-steel hover:text-cold')}
            >
              {(moreOpen || moreActive) && <ActiveMark />}
              <Ellipsis aria-hidden className="size-5" strokeWidth={1.75} />
              More
            </Dialog.Trigger>
          </li>
        </ul>
      </nav>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none md:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[64] max-h-[70vh] overflow-y-auto border-t border-cold/10 bg-abyss data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom motion-reduce:animate-none md:hidden"
        >
          <div className="flex items-center justify-between pl-5 pr-2">
            <Dialog.Title className="font-gaming text-lg font-bold uppercase tracking-tight text-cold">More</Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="flex size-11 items-center justify-center text-steel transition-colors hover:text-cold"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          <ul className="border-t border-cold/10">
            {moreItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-cold/10 last:border-b-0">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex min-h-12 items-center justify-between px-5 text-sm transition-colors',
                      active ? 'text-provela' : 'text-cold/85 hover:text-cold',
                    )}
                  >
                    {item.label}
                    <ChevronRight aria-hidden className="size-4 text-steel" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
