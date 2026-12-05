import { HScroll } from '@/components/blocks/h-scroll';
import { controlPrimaryButtonClass } from '@/components/controls/styles';
import { LiveBadge, SectionLink } from '@/components/home/parts';
import {
  bodyClass,
  figureClass,
  filledButtonFxClass,
  hairlineClass,
  itemTitleClass,
  metaClass,
} from '@/components/home/styles';
import type { MatchBarView, MatchPlateView, RailMatchView } from '@/components/home/view';
import { Container } from '@/components/layout';
import { isReady } from '@/components/site/nav-config';
import { cn } from '@/lib/utils';

/** "Provela Shokunin v Vanguard", read out as "versus". */
function Pairing({ match, className }: { match: RailMatchView; className?: string }) {
  return (
    <p className={className}>
      {match.home} <span aria-hidden>v</span>
      <span className="sr-only">versus</span> {match.away}
    </p>
  );
}

function Score({ score }: { score: { us: number; them: number } }) {
  return (
    <>
      {score.us}
      <span aria-hidden>–</span>
      <span className="sr-only"> to </span>
      {score.them}
    </>
  );
}

/** The lead cell while a match is being played: where it is, who is playing, the way in. */
function LiveLead({ match }: { match: RailMatchView }) {
  return (
    <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
      <div className="min-w-0">
        <p className="flex items-center gap-2.5">
          <LiveBadge pulse />
          <span className={cn(metaClass, 'truncate')}>{match.competition}</span>
        </p>
        <Pairing match={match} className={cn(itemTitleClass, 'mt-2')} />
      </div>
      {match.watchHref && (
        <a
          href={match.watchHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(controlPrimaryButtonClass, filledButtonFxClass, 'w-full shrink-0 lg:w-auto')}
        >
          Watch live
          <span className="sr-only">
            : {match.home} versus {match.away} (opens in a new tab)
          </span>
        </a>
      )}
    </div>
  );
}

/** With nothing live, the next fixture leads: its day, the pairing, and its kick-off large. */
function NextLead({ match }: { match: RailMatchView }) {
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <div className="min-w-0">
        <p className={cn(metaClass, 'truncate')}>
          Next match{match.day && ` · ${match.day}`}
        </p>
        <Pairing match={match} className={cn(itemTitleClass, 'mt-1.5')} />
        <p className={cn(metaClass, 'mt-0.5 truncate')}>{match.competition}</p>
      </div>
      <p className={cn(figureClass, 'shrink-0 text-4xl leading-10')}>{match.time}</p>
    </div>
  );
}

function NoFixtures() {
  return (
    <div>
      <p className={metaClass}>Next match</p>
      <p className={cn(bodyClass, 'mt-1.5 text-steel')}>Fixtures appear here once they are scheduled.</p>
    </div>
  );
}

/** One fixture or result: when it is or how it went, the two sides, and the time or score large. */
function Plate({ plate }: { plate: MatchPlateView }) {
  const { kind, match } = plate;
  // Short enough never to be cut: the day for a fixture, the outcome and day for a result.
  const context = (kind === 'next' ? [match.day] : [match.outcome, match.day]).filter(Boolean).join(' · ');
  return (
    <article
      aria-label={`${match.home} versus ${match.away}`}
      className="flex h-full items-center justify-between gap-3 px-5 py-4 lg:min-h-26 lg:py-0"
    >
      <div className="min-w-0">
        <p className={cn(metaClass, 'truncate')}>{context}</p>
        <p className="mt-1 truncate font-sans text-[0.9375rem] font-semibold leading-5 text-cold">{match.home}</p>
        <p className="truncate font-sans text-[0.9375rem] leading-5 text-body-copy">{match.away}</p>
      </div>
      {kind === 'next' && <p className={cn(figureClass, 'shrink-0')}>{match.time}</p>}
      {kind === 'result' &&
        (match.score ? (
          <p className={cn(figureClass, 'shrink-0')}>
            <Score score={match.score} />
          </p>
        ) : (
          <p className={cn(metaClass, 'shrink-0')}>No score</p>
        ))}
    </article>
  );
}

const PLATE_COLUMNS = ['md:grid-cols-1', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3'];

/**
 * The match bar: a scoreboard directly under the hero, shown only when there are matches.
 * On a wide screen it is one row: the lead cell (the live match, else the next fixture)
 * behind an accent bar, then up to three plates divided by hairlines. On a phone the lead
 * cell stacks and the plates run sideways.
 */
export function MatchBar({ bar }: { bar: MatchBarView }) {
  const hasPlates = bar.plates.length > 0;
  return (
    <section aria-label="Matches" className={cn('relative border-b bg-void', hairlineClass)}>
      <Container className="lg:flex lg:items-stretch">
        <div
          className={cn(
            'flex items-center border-provela py-5 lg:min-h-26 lg:border-l-2 lg:py-0 lg:pl-5 lg:pr-6',
            hasPlates ? 'lg:w-[26.5rem] lg:shrink-0' : 'lg:flex-1',
          )}
        >
          {bar.live && <LiveLead match={bar.live} />}
          {bar.leadNext && <NextLead match={bar.leadNext} />}
          {bar.noFixtures && <NoFixtures />}
        </div>

        {hasPlates && (
          <HScroll
            label="Fixtures and results"
            className={cn('gap-0 border-t md:gap-0 lg:flex-1 lg:border-t-0', hairlineClass)}
            gridClassName={PLATE_COLUMNS[bar.plates.length]}
            // The first plate starts at the page's leading edge until it has the lead cell beside it.
            itemClassName={cn(
              'basis-[15rem] border-l first:border-l-0 lg:first:border-l [&:first-child>article]:pl-0 lg:[&:first-child>article]:pl-5',
              hairlineClass,
            )}
          >
            {bar.plates.map((plate) => (
              <Plate key={plate.match.id} plate={plate} />
            ))}
          </HScroll>
        )}
      </Container>

      {isReady('/matches') && (
        <Container className={cn('flex justify-end border-t py-3', hairlineClass)}>
          <SectionLink href="/matches">All matches</SectionLink>
        </Container>
      )}
    </section>
  );
}
