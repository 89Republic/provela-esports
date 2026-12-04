import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { PrizePlate } from '@/components/prize-plate';
import { FeaturePanel } from '@/components/blocks/feature-panel';
import { SectionTitle } from '@/components/blocks/section-title';
import { monoLabelClass } from '@/components/blocks/styles';
import { isRegistrationOpen, prizeContext, registrationClosesOn, teamsCount } from '@/lib/tournament-display';
import type { Tournament } from '@/lib/types';
import { formatShortDate } from '@/lib/utils';

const PANEL_ART = '/images/provela-hero-bg.png';

function dateRange(event: Tournament): string {
  const start = formatShortDate(event.startDate);
  const end = formatShortDate(event.endDate);
  if (start && end) return `${start} to ${end}`;
  return start || end;
}

/**
 * The Command Center: the event open for registration as one feature panel, and
 * the event under way as a single line under it. Status comes from the event data;
 * once Developer A's computed status lands, only the two `find`s change.
 */
export function FcxBand({ events }: { events: Tournament[] }) {
  const open = events.find(isRegistrationOpen);
  const underWay = events.find((event) => event.status === 'active' && event.id !== open?.id);
  if (!open && !underWay) return null;

  const closes = open ? registrationClosesOn(open) : '';

  return (
    <section className="bg-section-a py-12 md:py-16">
      <Container>
        <SectionTitle title="The Command Center" href="/fcx" linkLabel="All FCX events" />

        {open && (
          <FeaturePanel
            eyebrow={closes ? `Open now · Closes ${closes}` : 'Open now'}
            title={open.name}
            facts={[
              { label: 'Teams', value: teamsCount(open) },
              { label: 'Dates', value: dateRange(open) },
              { label: 'Format', value: open.format },
              { label: 'Game', value: open.game },
            ]}
            aside={open.prizePool ? <PrizePlate prizePool={open.prizePool} context={prizeContext(open)} /> : undefined}
            action={{ label: 'Register team', href: `/fcx/${open.id}` }}
            backgroundImage={PANEL_ART}
          />
        )}

        {underWay && (
          <Link
            href={`/fcx/${underWay.id}`}
            className="group mt-4 flex items-center justify-between gap-4 border-b border-cold/10 py-4"
          >
            <span className="min-w-0">
              <span className={`${monoLabelClass} block`}>Under way</span>
              <span className="mt-1 block truncate text-sm text-cold transition-colors group-hover:text-provela">
                {prizeContext(underWay)}
              </span>
            </span>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-steel" />
          </Link>
        )}
      </Container>
    </section>
  );
}
