import Link from 'next/link';
import { Container } from '@/components/layout';
import { HScroll } from '@/components/blocks/h-scroll';
import { ImageTile } from '@/components/blocks/image-tile';
import { SectionTitle } from '@/components/blocks/section-title';
import type { Sponsor, Streamer } from '@/lib/types';
import { cn } from '@/lib/utils';

function PartnerGrid({ sponsors, className }: { sponsors: Sponsor[]; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-3', className)}>
      {sponsors.map((sponsor) => (
        <li key={sponsor.id}>
          <Link
            href="/partners"
            className="flex h-20 items-center justify-center border border-cold/10 bg-black transition-colors hover:border-provela/50 md:h-18"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sponsor.logo} alt={sponsor.name} className="max-h-[60%] max-w-[72%] object-contain" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Broadcast Wall and Backed By in one band: creators (live first) as poster
 * tiles beside a static partner grid. The partner grid replaces the old marquee.
 */
export function BroadcastPartnersBand({ streamers, sponsors }: { streamers: Streamer[]; sponsors: Sponsor[] }) {
  const creators = [...streamers]
    .sort((a, b) => Number(b.status === 'live') - Number(a.status === 'live'))
    .slice(0, 4);
  if (creators.length === 0 && sponsors.length === 0) return null;

  return (
    <section className="bg-section-a py-12 md:py-16">
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
        {creators.length > 0 && (
          <div className={sponsors.length === 0 ? 'lg:col-span-2' : undefined}>
            <SectionTitle title="The Broadcast Wall" href="/streamers" linkLabel="All creators" />
            <HScroll label="Creators" gridClassName="md:grid-cols-4" itemClassName="basis-[42%]">
              {creators.map((creator) => (
                <ImageTile
                  key={creator.id}
                  shape="poster"
                  href={`/streamers/${creator.id}`}
                  image={creator.avatar}
                  title={creator.name}
                  eyebrow={creator.game}
                  badge={creator.status === 'live' ? 'live' : undefined}
                />
              ))}
            </HScroll>
          </div>
        )}

        {sponsors.length > 0 && (
          <div className={creators.length === 0 ? 'lg:col-span-2' : undefined}>
            <SectionTitle title="Backed by" href="/partners" linkLabel="All partners" />
            <PartnerGrid sponsors={sponsors} className="md:grid-cols-4 lg:grid-cols-2" />
          </div>
        )}
      </Container>
    </section>
  );
}
