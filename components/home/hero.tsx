import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { MatchPlate, type MatchView } from '@/components/blocks/match-plate';
import { arrowLinkClass, outlineButtonClass } from '@/components/blocks/styles';
import { isReady } from '@/components/site/nav-config';

/** Swap for the soldier key art once it's added to public/images. */
const HERO_ART = '/images/provela-hero-bg.png';

/**
 * Hero with the live match beside it: the live match (or, when nothing is live, the
 * next one) as the large plate, then the next two fixtures. Without any matches the
 * panel is left out and the hero copy stands alone.
 */
export function Hero({ live, upcoming }: { live?: MatchView; upcoming: MatchView[] }) {
  const lead = live ?? upcoming[0];
  const next = (live ? upcoming : upcoming.slice(1)).slice(0, 2);

  return (
    <section className="relative overflow-hidden bg-void pb-12 pt-24 md:pb-16 md:pt-28 lg:pb-20 lg:pt-32">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${HERO_ART}")` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,var(--void-black)_15%,oklch(0.045_0.012_255/0.75)_55%,oklch(0.045_0.012_255/0.45)),linear-gradient(to_top,var(--void-black),transparent_45%)]"
      />

      <Container className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-12">
        <div>
          <h1 className="font-gaming text-[2.5rem] font-bold uppercase leading-[0.95] tracking-tight text-cold sm:text-6xl lg:text-7xl">
            Are you
            <br />
            competitive?
          </h1>
          <p className="mt-5 max-w-lg text-base text-body-copy sm:text-lg">
            Elite tournaments, creator-led broadcasts, and competitive divisions across EA FC, CODM, eFootball, and
            beyond.
          </p>
          <Link href="/divisions" className={`${outlineButtonClass} mt-7`}>
            Meet the teams
          </Link>
        </div>

        {lead && (
          <div className="corner-frame">
            <div className="border border-cold/10 bg-void/85 p-5 backdrop-blur-sm">
              <MatchPlate match={lead} variant="feature" />
              {next.length > 0 && (
                <div role="list" aria-label="Next up" className="mt-5">
                  {next.map((match) => (
                    <div role="listitem" key={match.id}>
                      <MatchPlate match={match} variant="row" />
                    </div>
                  ))}
                </div>
              )}
              {isReady('/matches') && (
                <Link href="/matches" className={`${arrowLinkClass} mt-3`}>
                  All matches
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
