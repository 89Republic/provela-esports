import Link from 'next/link';
import { controlPrimaryButtonClass } from '@/components/controls/styles';
import { SectionHeading, SectionLink } from '@/components/home/parts';
import {
  bodyClass,
  filledButtonFxClass,
  focusRingClass,
  hairlineClass,
  itemTitleClass,
  metaClass,
  rowHoverClass,
  valueClass,
} from '@/components/home/styles';
import type { FcxView, UnderWayView } from '@/components/home/view';
import { PrizePlate } from '@/components/prize-plate';
import { cn } from '@/lib/utils';

/**
 * The FCX event taking registrations: its name and when registration closes, three facts,
 * the prize on its gold plate, and the one filled action. The event under way, when there
 * is one, is a single line under it.
 */
export function FcxBlock({ event, underWay }: { event: FcxView; underWay?: UnderWayView }) {
  return (
    <section aria-labelledby="home-fcx">
      <SectionHeading id="home-fcx" title="FCX" href="/fcx" linkLabel="All FCX events" />

      {/* Phone: the status sits above the name. Wide: it trails on the name's line. */}
      <div className="mt-3.5 flex flex-col-reverse gap-0.5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-3">
        <h3 className={cn(itemTitleClass, 'min-w-0')}>
          <Link href={event.href} className={cn('transition-colors hover:text-provela', focusRingClass)}>
            {event.name}
          </Link>
        </h3>
        <p className={cn(metaClass, 'lg:shrink-0 lg:text-right')}>{event.status}</p>
      </div>

      <dl className="mt-3.5">
        {event.facts.map((fact) => (
          <div
            key={fact.label}
            className={cn(
              'flex items-center justify-between gap-4 border-b py-[0.5625rem] last:border-b-0',
              hairlineClass,
            )}
          >
            <dt className={cn(bodyClass, 'shrink-0 text-steel')}>{fact.label}</dt>
            <dd className={cn(valueClass, 'min-w-0 text-right')}>{fact.value}</dd>
          </div>
        ))}
      </dl>

      {event.prizePool && <PrizePlate prizePool={event.prizePool} context={event.prizeContext} className="mt-3.5" />}
      <Link
        href={event.registerHref}
        className={cn(controlPrimaryButtonClass, filledButtonFxClass, 'w-full px-7', event.prizePool ? 'mt-3' : 'mt-3.5')}
      >
        Register team
        <span className="sr-only"> for {event.name}</span>
      </Link>

      {underWay && (
        <div className={cn('mt-3.5 border-y py-3.5 lg:border-b-0 lg:pb-0', hairlineClass)}>
          <p className={metaClass}>Under way</p>
          <Link href={underWay.href} className={cn('group mt-0.5 block', focusRingClass)}>
            <span className={cn(bodyClass, rowHoverClass, 'text-cold')}>{underWay.line}</span>
          </Link>
        </div>
      )}
    </section>
  );
}

/**
 * With no event open, the event under way is one line, and one line is not a column: it
 * runs across the page between two hairlines, its link at the trailing edge.
 */
export function UnderWayStrip({ underWay }: { underWay: UnderWayView }) {
  return (
    <section
      aria-label="FCX event under way"
      className={cn('border-y py-3.5 lg:flex lg:items-center lg:gap-3', hairlineClass)}
    >
      <div className="flex items-center justify-between gap-3 lg:contents">
        <p className={cn(metaClass, 'shrink-0')}>Under way</p>
        <SectionLink href="/fcx" className="lg:order-last">
          All FCX events
        </SectionLink>
      </div>
      <Link href={underWay.href} className={cn('group mt-0.5 block min-w-0 lg:mt-0 lg:flex-1', focusRingClass)}>
        <span className={cn(bodyClass, rowHoverClass, 'text-cold')}>{underWay.line}</span>
      </Link>
    </section>
  );
}
