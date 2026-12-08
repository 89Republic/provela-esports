import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { arrowLinkClass } from '@/components/blocks/styles';
import { cn } from '@/lib/utils';

/**
 * Compact section title (24px) with an optional "All …" link on the right,
 * replacing the 60px scene headers on Audit v2 screens.
 */
export function SectionTitle({
  title,
  href,
  linkLabel,
  as: Heading = 'h2',
  className,
}: {
  title: string;
  href?: string;
  /** Visible link text, e.g. "All results". Say where it goes. */
  linkLabel?: string;
  as?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cn('mb-5 flex items-end justify-between gap-4 md:mb-6', className)}>
      <Heading className="font-gaming text-2xl font-bold uppercase leading-7 tracking-tight text-cold">
        {title}
      </Heading>
      {href && linkLabel && (
        <Link href={href} className={cn(arrowLinkClass, 'shrink-0')}>
          {linkLabel}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      )}
    </div>
  );
}
