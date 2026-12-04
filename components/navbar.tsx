'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '@/components/brand-logo';
import { BottomBar } from '@/components/site/bottom-bar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  CLUB_LINKS,
  EXPLORE_LINKS,
  JOIN_FCX,
  TABLET_MORE,
  TABLET_PRIMARY,
  isActive,
  visible,
  type NavItem,
} from '@/components/site/nav-config';
import { cn } from '@/lib/utils';

const linkClass =
  'relative inline-flex h-16 items-center px-3 font-gaming text-xs font-semibold uppercase tracking-[0.15em] transition-colors';

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(linkClass, active ? 'text-cold' : 'text-cold/70 hover:text-cold')}
    >
      {item.label}
      {active && (
        <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-3 h-0.5 bg-provela" />
      )}
    </Link>
  );
}

/** A group with one ready item is a plain link; with more it opens a menu. */
function NavGroup({ label, items, pathname }: { label: string; items: NavItem[]; pathname: string }) {
  const ready = visible(items);
  if (ready.length === 0) return null;
  if (ready.length === 1) return <NavLink item={ready[0]} pathname={pathname} />;

  const active = ready.some((item) => isActive(pathname, item.href));
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={cn(
          linkClass,
          'group gap-1 outline-none focus-visible:text-cold',
          active ? 'text-cold' : 'text-cold/70 hover:text-cold data-[state=open]:text-cold',
        )}
      >
        {label}
        <ChevronDown aria-hidden className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={-8}
        className="min-w-44 rounded-none border-cold/10 bg-abyss p-1 shadow-xl"
      >
        {ready.map((item) => (
          <DropdownMenuItem
            key={item.href}
            asChild
            className={cn(
              'rounded-none px-3 py-2.5 text-sm focus:bg-cold/5 focus:text-cold',
              isActive(pathname, item.href) ? 'text-provela' : 'text-cold/85',
            )}
          >
            <Link href={item.href}>{item.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 z-50 h-16 w-full border-b transition-colors duration-300',
          scrolled
            ? 'border-cold/10 bg-void/95 fine:bg-void/85 fine:backdrop-blur-xl'
            : 'border-transparent bg-linear-to-b from-void/90 to-void/40',
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Provela Esports home" className="group flex shrink-0 items-center">
            <BrandLogo
              imgClassName="mt-0.5 h-4 w-auto object-contain transition-all duration-300 group-hover:drop-shadow-[0_0_16px_oklch(0.66_0.17_256/0.5)] sm:h-5"
            />
          </Link>

          {/* desktop: every explore link plus the Club menu */}
          <nav aria-label="Main" className="hidden items-center lg:flex">
            {visible(EXPLORE_LINKS).map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
            <NavGroup label="Club" items={CLUB_LINKS} pathname={pathname} />
          </nav>

          {/* tablet: four links plus More */}
          <nav aria-label="Main" className="mr-auto hidden items-center md:flex lg:hidden">
            {visible(TABLET_PRIMARY).map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
            <NavGroup label="More" items={TABLET_MORE} pathname={pathname} />
          </nav>

          <Link
            href={JOIN_FCX.href}
            className="inline-flex h-11 shrink-0 items-center border border-provela px-4 font-gaming text-xs font-semibold uppercase tracking-[0.15em] text-provela transition-colors hover:bg-provela/10 md:h-9"
          >
            {JOIN_FCX.label}
          </Link>
        </div>
      </header>

      {/* Kept outside <header>: its backdrop-filter would make it the containing
          block for this fixed bar and pin it to the top. */}
      <BottomBar />
    </>
  );
}
