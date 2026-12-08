import { Play } from 'lucide-react';
import { formatMatchDay, formatMatchTime } from '@/components/blocks/match-format';
import { boxClass, monoLabelClass, outlineButtonClass, primaryButtonClass } from '@/components/blocks/styles';
import { cn } from '@/lib/utils';

/**
 * What a match plate shows. Pages map their data into this shape (see
 * components/matches/to-match-view.ts), so plates never depend on the data layer.
 */
export interface MatchView {
  id: string;
  state: 'live' | 'upcoming' | 'result';
  /** "CODM · FCX Open Qualifier" */
  competition: string;
  /** The Provela side. */
  teamA: string;
  /** The opponent. */
  teamB: string;
  /** UTC ISO start time. Shown in GMT. */
  startsAt: string;
  /** Provela's score first. Absent when no score was recorded. */
  score?: { us: number; them: number };
  watchHref?: string;
}

type Variant = 'feature' | 'card' | 'row';

function LivePill() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-signal/20 px-1.5 py-0.5 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-signal">
      <span aria-hidden className="live-dot size-1.5 shrink-0 rounded-full bg-signal" />
      Live
    </span>
  );
}

function outcome(score: MatchView['score']): string {
  if (!score) return '';
  if (score.us > score.them) return 'Won';
  if (score.us < score.them) return 'Lost';
  return 'Draw';
}

function WatchLink({ match, variant }: { match: MatchView; variant: Variant }) {
  if (!match.watchHref) return null;
  const label = variant === 'feature' ? 'Watch live' : 'Watch';
  return (
    <a
      href={match.watchHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        variant === 'feature' ? primaryButtonClass : outlineButtonClass,
        variant === 'feature' && 'w-full @min-[34rem]/plate:w-auto',
        variant !== 'feature' && 'px-4',
      )}
    >
      {variant === 'feature' && <Play aria-hidden className="size-3.5 fill-current" />}
      {label}
      <span className="sr-only">
        {' '}
        {match.teamA} versus {match.teamB} (opens in a new tab)
      </span>
    </a>
  );
}

/** The large figure on the right: kick-off time, score, or a quiet note. */
function Figure({ match, size }: { match: MatchView; size: 'lg' | 'md' }) {
  const figureClass = cn(
    'font-gaming font-bold leading-none tabular-nums text-cold',
    size === 'lg' ? 'text-4xl' : 'text-xl',
  );

  if (match.state === 'upcoming') {
    return <p className={figureClass}>{formatMatchTime(match.startsAt)}</p>;
  }
  if (match.state === 'result') {
    return match.score ? (
      <p className={figureClass}>
        {match.score.us}
        <span aria-hidden>–</span>
        <span className="sr-only"> to </span>
        {match.score.them}
      </p>
    ) : (
      <p className="text-right text-xs text-steel">Score not recorded</p>
    );
  }
  return null;
}

/**
 * One match in one of three states: live (with Watch), upcoming (large GMT time),
 * result (score and Won). `feature` is the hero panel's large plate, `card` a boxed
 * plate for grids and columns, `row` an unboxed line for lists such as Next up.
 */
export function MatchPlate({
  match,
  variant = 'card',
  className,
}: {
  match: MatchView;
  variant?: Variant;
  className?: string;
}) {
  const label = `${match.teamA} versus ${match.teamB}`;
  const day = formatMatchDay(match.startsAt);

  if (variant === 'row') {
    return (
      <article
        aria-label={label}
        className={cn('flex items-center justify-between gap-4 border-t border-cold/10 py-3', className)}
      >
        <div className="min-w-0">
          {match.state === 'live' && <LivePill />}
          <p className="truncate text-sm text-cold">{match.teamA}</p>
          <p className="truncate text-sm text-body-copy">{match.teamB}</p>
        </div>
        {match.state === 'live' ? (
          <WatchLink match={match} variant="row" />
        ) : (
          <div className="shrink-0 text-right">
            {match.state === 'upcoming' && <p className={monoLabelClass}>{day}</p>}
            {match.state === 'result' && match.score && <p className={monoLabelClass}>{outcome(match.score)}</p>}
            <div className="mt-1">
              <Figure match={match} size="md" />
            </div>
          </div>
        )}
      </article>
    );
  }

  if (variant === 'feature') {
    return (
      <article aria-label={label} className={cn('@container/plate', className)}>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {match.state === 'live' && <LivePill />}
          <p className={cn(monoLabelClass, 'truncate')}>{match.competition}</p>
          {match.state === 'upcoming' && <p className={cn(monoLabelClass, 'ml-auto')}>{day}</p>}
        </div>
        <div className="mt-3 flex flex-col gap-4 @min-[34rem]/plate:flex-row @min-[34rem]/plate:items-end @min-[34rem]/plate:justify-between">
          <p className="font-gaming text-2xl font-bold uppercase leading-[1.15] tracking-tight text-cold @min-[34rem]/plate:text-[1.75rem]">
            <span className="block">{match.teamA}</span>
            <span className="block">{match.teamB}</span>
          </p>
          {match.state === 'live' ? <WatchLink match={match} variant="feature" /> : <Figure match={match} size="lg" />}
        </div>
      </article>
    );
  }

  return (
    <article aria-label={label} className={cn(boxClass, 'flex flex-col justify-between gap-3 p-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {match.state === 'live' && <LivePill />}
          <p className={cn(monoLabelClass, 'truncate')}>{match.competition}</p>
        </div>
        {match.state === 'upcoming' && <p className={cn(monoLabelClass, 'shrink-0 text-cold/80')}>{day}</p>}
        {match.state === 'result' && match.score && (
          <p className={cn(monoLabelClass, 'shrink-0 text-cold/80')}>{outcome(match.score)}</p>
        )}
        {match.state === 'result' && !match.score && day && (
          <p className={cn(monoLabelClass, 'shrink-0')}>{day}</p>
        )}
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-cold">{match.teamA}</p>
          <p className="truncate text-sm text-body-copy">{match.teamB}</p>
        </div>
        {match.state === 'live' ? <WatchLink match={match} variant="card" /> : <Figure match={match} size="lg" />}
      </div>
    </article>
  );
}
