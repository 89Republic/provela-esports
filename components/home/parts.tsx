import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { sectionLinkArrowClass, sectionLinkClass, sectionTitleClass } from '@/components/home/styles';
import { cn } from '@/lib/utils';

/** "All news →": where a section's full list lives. */
export function SectionLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn(sectionLinkClass, className)}>
      {children}
      <ArrowRight aria-hidden className={sectionLinkArrowClass} />
    </Link>
  );
}

/**
 * A section's header: the title at the leading edge and its "All …" link, with an arrow,
 * at the trailing edge of the same line.
 */
export function SectionHeading({
  id,
  title,
  href,
  linkLabel,
  className,
}: {
  /** Names the section: point the section's `aria-labelledby` at it. */
  id: string;
  title: string;
  href?: string;
  /** Says where the link goes, e.g. "All matches". */
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <h2 id={id} className={sectionTitleClass}>
        {title}
      </h2>
      {href && linkLabel && <SectionLink href={href}>{linkLabel}</SectionLink>}
    </div>
  );
}

/**
 * "Live" as a tinted pill. The two colours are the Figma styles Status/Live tint and
 * Status/Live on tint, which the theme does not hold yet.
 */
export function LiveBadge({ className, pulse = false }: { className?: string; pulse?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center rounded-full bg-[#551014] px-2 font-sans text-[0.6875rem] font-bold uppercase leading-3.5 tracking-[0.12em] text-[#ffdfdd]',
        className,
      )}
    >
      {/* The site's live pulse, for the one place a match is being played right now. */}
      {pulse && <span aria-hidden className="live-dot mr-1.5 size-1.5 shrink-0 rounded-full bg-[#ffdfdd]" />}
      Live
    </span>
  );
}

/** Uploaded art, as opposed to the stock placeholder photo. */
export function hasArt(image: string): boolean {
  return Boolean(image.trim()) && !/placeholder/i.test(image);
}
