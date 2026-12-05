import { controlPrimaryButtonClass } from '@/components/controls/styles';
import { LiveBadge, SectionHeading } from '@/components/home/parts';
import {
  bodyClass,
  figureClass,
  filledButtonFxClass,
  hairlineClass,
  itemTitleClass,
  metaClass,
} from '@/components/home/styles';
import type { RailMatchView, RailView } from '@/components/home/view';
import { isReady } from '@/components/site/nav-config';
import { cn } from '@/lib/utils';

/** "Provela Shokunin v Vanguard" on one line, read out as "versus". */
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

/** The live match: where it is, who is playing, and the way in. */
function LiveBlock({ match }: { match: RailMatchView }) {
  return (
    <div className={cn('border-b pb-4 pt-3.5', hairlineClass)}>
      <p className="flex items-center gap-2.5">
        <LiveBadge />
        <span className={cn(metaClass, 'min-w-0')}>{match.competition}</span>
      </p>
      <Pairing match={match} className={cn(itemTitleClass, 'mt-2.5')} />
      {match.watchHref && (
        <a
          href={match.watchHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(controlPrimaryButtonClass, filledButtonFxClass, 'mt-2.5 w-full px-7')}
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

/** With nothing live, the next fixture leads: the pairing a weight up, its time beside it. */
function NextBlock({ match }: { match: RailMatchView }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 border-b pb-4 pt-3.5', hairlineClass)}>
      <div className="min-w-0">
        <Pairing match={match} className={itemTitleClass} />
        <p className={cn(metaClass, 'mt-0.5')}>{match.day}</p>
      </div>
      <p className={cn(figureClass, 'shrink-0')}>{match.time}</p>
    </div>
  );
}

/**
 * One fixture or result. On a wide rail the pairing is one line; on a phone the two sides
 * stack, the opponent a step quieter, and a result's outcome moves under its score.
 */
function MatchRow({ match, kind }: { match: RailMatchView; kind: 'next' | 'result' }) {
  const meta = kind === 'next' ? match.day : match.competition;
  return (
    <li className={cn('flex items-center justify-between gap-3 border-b py-3 lg:py-[0.5625rem]', hairlineClass)}>
      <div className="min-w-0">
        <p className={cn(bodyClass, 'text-cold')}>
          <span className="block lg:inline">{match.home}</span>
          <span className="sr-only lg:not-sr-only">
            {' '}
            <span aria-hidden>v</span>
            <span className="sr-only">versus</span>{' '}
          </span>
          <span className="mt-0.5 block text-body-copy lg:mt-0 lg:inline lg:text-cold">{match.away}</span>
        </p>
        <p className={cn(metaClass, 'mt-0.5')}>
          {kind === 'result' && match.outcome && <span className="hidden lg:inline">{match.outcome} · </span>}
          {meta}
        </p>
      </div>
      {kind === 'next' && <p className={cn(figureClass, 'shrink-0')}>{match.time}</p>}
      {kind === 'result' &&
        (match.score ? (
          <p className="shrink-0 text-right">
            <span className={cn(figureClass, 'block')}>
              <Score score={match.score} />
            </span>
            {match.outcome && <span className={cn(metaClass, 'block lg:hidden')}>{match.outcome}</span>}
          </p>
        ) : (
          <p className={cn(metaClass, 'shrink-0 text-right')}>Score not recorded</p>
        ))}
    </li>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <h3 className={cn(metaClass, 'pt-3.5 lg:pb-0.5 lg:pt-3')}>{children}</h3>;
}

/**
 * Matches beside the lead image: the live match (or the next fixture) as the lead block,
 * then short lists of what is next and what was played. No boxes: hairlines separate the
 * rows and each row ends in its figure.
 */
export function MatchesRail({ rail }: { rail: RailView }) {
  return (
    <section aria-labelledby="home-matches">
      <SectionHeading
        id="home-matches"
        title="Matches"
        href={isReady('/matches') ? '/matches' : undefined}
        linkLabel="All matches"
      />

      {rail.live && <LiveBlock match={rail.live} />}
      {rail.leadNext && <NextBlock match={rail.leadNext} />}

      {rail.next.length > 0 && (
        <>
          <GroupLabel>Next</GroupLabel>
          <ul>
            {rail.next.map((match) => (
              <MatchRow key={match.id} match={match} kind="next" />
            ))}
          </ul>
        </>
      )}

      {rail.noFixtures && (
        <>
          <GroupLabel>Next</GroupLabel>
          <p className={cn(bodyClass, 'border-b py-[0.5625rem] text-steel', hairlineClass)}>
            Fixtures appear here once they are scheduled.
          </p>
        </>
      )}

      {rail.results.length > 0 && (
        <>
          <GroupLabel>Results</GroupLabel>
          <ul>
            {rail.results.map((match) => (
              <MatchRow key={match.id} match={match} kind="result" />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
