import { CreatorsBlock } from '@/components/home/creators-block';
import { Entrance } from '@/components/home/entrance';
import { MatchBar } from '@/components/home/match-bar';
import { NewsBlock } from '@/components/home/news-block';
import { PartnersBlock } from '@/components/home/partners-block';
import type { FrontPageView } from '@/components/home/view';
import { Container } from '@/components/layout';
import { DivisionsScene } from '@/components/scenes/divisions-scene';
import { FeaturedMatchScene } from '@/components/scenes/featured-match';
import { FinalCta } from '@/components/scenes/final-cta';
import { HeroScene } from '@/components/scenes/hero-scene';
import { TournamentCenter } from '@/components/scenes/tournament-center';
import { cn } from '@/lib/utils';

/** The hairline between the two columns of the news row, wide screens only. */
const COLUMN_RULE =
  'lg:relative lg:before:absolute lg:before:inset-y-0 lg:before:-left-[1.5625rem] lg:before:w-px lg:before:bg-cold/10';

/**
 * The front page, top to bottom: the full-screen hero; the match bar directly under it
 * when there are matches; Pick Your World; the Command Center; the Featured Match scene
 * when enabled; news beside creators; the partners; and the closing call to action.
 *
 * The hero, Pick Your World, the Command Center, Featured Match and the closing section
 * are the scenes from before the homepage rebuild, restored as they were.
 */
export function FrontPage({ view }: { view: FrontPageView }) {
  const { matchBar, divisions, tournaments, featuredMatch, news, creators, partners } = view;
  const hasNews = news.length > 0;
  const hasCreators = creators.length > 0;

  return (
    <main>
      {/* Entrances start hidden and are shown by script. Without scripts, show everything. */}
      <noscript>
        <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
      </noscript>

      <HeroScene />

      {matchBar && (
        <Entrance from="up" amount={0.1}>
          <MatchBar bar={matchBar} />
        </Entrance>
      )}

      {divisions.length > 0 && <DivisionsScene divisions={divisions} />}

      {/* FCX: the event, its bracket, the countdown, the prize and the way in. It renders
          nothing when there are no events. */}
      <TournamentCenter tournaments={tournaments} />

      {featuredMatch?.enabled && <FeaturedMatchScene match={featuredMatch} />}

      {(hasNews || hasCreators) && (
        <Container className="pt-3 lg:pt-12">
          <div
            className={cn(
              'grid grid-cols-1 gap-x-12 md:grid-cols-2 lg:gap-x-[3.0625rem]',
              // News with Creators beside it has most of the row, and lays itself out to use it.
              hasNews && hasCreators ? 'lg:grid-cols-[minmax(0,1fr)_24rem]' : 'md:grid-cols-1 lg:grid-cols-1',
            )}
          >
            {hasNews && (
              <Entrance amount={0.2} className="pt-7 lg:pt-0">
                <NewsBlock items={news} wide />
              </Entrance>
            )}
            {hasCreators && (
              <Entrance delay={0.08} amount={0.2} className={cn('pt-7 lg:pt-0', hasNews && COLUMN_RULE)}>
                <CreatorsBlock creators={creators} />
              </Entrance>
            )}
          </div>
        </Container>
      )}

      {partners.length > 0 && (
        <Container>
          <Entrance from="none" amount={0.4} className="py-10 lg:py-12">
            <PartnersBlock partners={partners} />
          </Entrance>
        </Container>
      )}

      <FinalCta />
    </main>
  );
}
