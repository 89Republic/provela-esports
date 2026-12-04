import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { arrowLinkClass, boxClass, monoLabelClass, primaryButtonClass } from '@/components/blocks/styles';
import { cn } from '@/lib/utils';

export interface Fact {
  label: string;
  value: string;
}

/**
 * One featured item with key–value facts and a single action, framed by corner
 * brackets (the open FCX event). `aside` holds the highlight beside the facts,
 * e.g. the PrizePlate; the action sits under it. The panel lays itself out by its
 * own width, so it works full width on the homepage and inside a column.
 */
export function FeaturePanel({
  eyebrow,
  title,
  subtitle,
  facts,
  aside,
  action,
  secondaryLink,
  backgroundImage,
  headingLevel = 'h3',
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  facts: Fact[];
  aside?: ReactNode;
  action?: { label: string; href: string };
  secondaryLink?: { label: string; href: string };
  backgroundImage?: string;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}) {
  const Heading = headingLevel;
  const visibleFacts = facts.filter((fact) => fact.value.trim());

  return (
    <section className={cn('corner-frame @container/panel', className)}>
      <div className={cn(boxClass, 'relative overflow-hidden')}>
        {backgroundImage && (
          <>
            <div
              aria-hidden
              className="absolute inset-0 bg-cover bg-center opacity-60"
              style={{ backgroundImage: `url("${encodeURI(backgroundImage)}")` }}
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(100deg,var(--void-black)_30%,oklch(0.045_0.012_255/0.7)_65%,oklch(0.045_0.012_255/0.35))]"
            />
          </>
        )}

        <div className="relative grid gap-6 p-5 sm:p-6 @min-[44rem]/panel:grid-cols-[minmax(0,1fr)_17rem] @min-[44rem]/panel:items-center @min-[44rem]/panel:gap-10 @min-[44rem]/panel:p-8">
          <div className="min-w-0">
            {eyebrow && <p className={monoLabelClass}>{eyebrow}</p>}
            <Heading className="mt-2 font-gaming text-2xl font-bold uppercase leading-tight tracking-tight text-cold @min-[44rem]/panel:text-[2rem]">
              {title}
            </Heading>
            {subtitle && <p className="mt-1 text-sm text-body-copy">{subtitle}</p>}
            {visibleFacts.length > 0 && (
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 @min-[30rem]/panel:grid-cols-4 @min-[44rem]/panel:grid-cols-2 @min-[60rem]/panel:grid-cols-4">
                {visibleFacts.map((fact) => (
                  <div key={fact.label}>
                    <dt className={cn(monoLabelClass, 'text-[0.625rem]')}>{fact.label}</dt>
                    <dd className="mt-1 line-clamp-2 text-sm text-cold">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {(aside || action || secondaryLink) && (
            <div className="flex flex-col gap-3">
              {aside}
              {action && (
                <Link href={action.href} className={cn(primaryButtonClass, 'w-full')}>
                  {action.label}
                </Link>
              )}
              {secondaryLink && (
                <Link href={secondaryLink.href} className={cn(arrowLinkClass, 'self-start')}>
                  {secondaryLink.label}
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
