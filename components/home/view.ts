import { registrationCloseTime } from '@/lib/event-status';
import { gmtDayLabel, gmtSpanLabel, gmtTimeLabel } from '@/lib/gmt';
import { homeLayout, type HomeSlot } from '@/lib/home-slot';
import { matchOutcome } from '@/lib/match-status';
import { prizeContext, teamsCount } from '@/lib/tournament-display';
import type { Division, Match, NewsArticle, Sponsor, Streamer, Tournament } from '@/lib/types';
import { formatShortDate } from '@/lib/utils';

/**
 * Everything the front page shows, already worded. The page and the dev state gallery
 * both build it with `toFrontPageView`, so a state looks the same in both.
 */

export interface RailMatchView {
  id: string;
  /** The Provela side. */
  home: string;
  away: string;
  /** "CODM · FCX Open Qualifier" */
  competition: string;
  /** "Mon 7 Dec", GMT. */
  day: string;
  /** "17:00", GMT. */
  time: string;
  score?: { us: number; them: number };
  outcome?: 'Won' | 'Lost' | 'Draw';
  watchHref?: string;
}

export interface RailView {
  /** The match being played now: the lead block, with Watch live. */
  live?: RailMatchView;
  /** With nothing live, the next fixture leads instead. */
  leadNext?: RailMatchView;
  /** Fixtures listed under "Next". */
  next: RailMatchView[];
  /** True when there is nothing live and nothing ahead, so "Next" says so. */
  noFixtures: boolean;
  results: RailMatchView[];
}

export interface FcxView {
  id: string;
  name: string;
  href: string;
  /** "Open now · Closes Sun 5 Jul" */
  status: string;
  facts: { label: string; value: string }[];
  prizePool: string;
  prizeContext: string;
  registerHref: string;
}

export interface UnderWayView {
  /** "FCX Pro Series S2 · Grand final 15 Jun" */
  line: string;
  href: string;
}

export interface NewsItemView {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  image: string;
  /** "Tournaments · 10 May" */
  meta: string;
}

export interface CreatorView {
  id: string;
  href: string;
  name: string;
  game: string;
  image: string;
  live: boolean;
}

export interface FrontPageView {
  slot: HomeSlot;
  rail?: RailView;
  /** The event open for registration. Shown beside the image or in the row below, by `slot`. */
  fcx?: FcxView;
  /** The event being played. Inside the FCX block when there is one, else a strip. */
  underWay?: UnderWayView;
  news: NewsItemView[];
  creators: CreatorView[];
  /** Every division, for the "Pick Your World" wall. */
  divisions: Division[];
  partners: Sponsor[];
}

const OUTCOME = { won: 'Won', lost: 'Lost', draw: 'Draw' } as const;

function toRailMatch(match: Match, divisions: Division[]): RailMatchView {
  const team = divisions.find((division) => division.id === match.teamId);
  return {
    id: match.id,
    home: team?.name ?? match.teamId,
    away: match.opponent,
    competition: match.competition,
    day: gmtDayLabel(match.startsAt),
    time: gmtTimeLabel(match.startsAt),
    score: match.score,
    outcome: match.score ? OUTCOME[matchOutcome(match.score)] : undefined,
    watchHref: match.streamUrl,
  };
}

function toFcx(event: Tournament, registerOnSite: boolean): FcxView {
  const closes = gmtDayLabel(registrationCloseTime(event));
  const facts = [
    { label: 'Teams', value: teamsCount(event) },
    { label: 'Dates', value: gmtSpanLabel(event.startDate, event.endDate, { year: false }) },
    { label: 'Game', value: event.game },
  ];
  return {
    id: event.id,
    name: event.name,
    href: `/fcx/${event.id}`,
    status: closes ? `Open now · Closes ${closes}` : 'Open now',
    facts: facts.filter((fact) => fact.value.trim()),
    prizePool: event.prizePool,
    prizeContext: prizeContext(event),
    // Until entries have somewhere to go, Register leads to the event page, as it does today.
    registerHref: registerOnSite ? `/fcx/${event.id}/register` : `/fcx/${event.id}`,
  };
}

function newsMeta(article: NewsArticle): string {
  return [article.category, formatShortDate(article.date)].filter(Boolean).join(' · ');
}

const latestFirst = (a: NewsArticle, b: NewsArticle) => new Date(b.date).getTime() - new Date(a.date).getTime();

export function toFrontPageView({
  matches,
  divisions,
  events,
  news,
  streamers,
  sponsors,
  registerOnSite,
  now = new Date(),
}: {
  /** In `getMatches` order. */
  matches: Match[];
  divisions: Division[];
  events: Tournament[];
  news: NewsArticle[];
  streamers: Streamer[];
  sponsors: Sponsor[];
  /** True once the registration form can send entries. */
  registerOnSite: boolean;
  now?: Date;
}): FrontPageView {
  const layout = homeLayout(matches, events, now);
  const view = (match: Match) => toRailMatch(match, divisions);

  let rail: RailView | undefined;
  if (layout.rail) {
    const { live, next, results } = layout.rail;
    rail = {
      live: live && view(live),
      leadNext: live ? undefined : next[0] && view(next[0]),
      next: (live ? next : next.slice(1)).map(view),
      noFixtures: !live && next.length === 0,
      results: results.map(view),
    };
  }

  return {
    slot: layout.slot,
    rail,
    fcx: layout.openEvent && toFcx(layout.openEvent, registerOnSite),
    underWay: layout.underWayEvent && {
      line: prizeContext(layout.underWayEvent),
      href: `/fcx/${layout.underWayEvent.id}`,
    },
    news: [...news]
      .sort(latestFirst)
      .slice(0, 3)
      .map((article) => ({
        id: article.id,
        href: `/news/${article.id}`,
        title: article.title,
        excerpt: article.excerpt,
        image: article.image,
        meta: newsMeta(article),
      })),
    creators: [...streamers]
      .sort((a, b) => Number(b.status === 'live') - Number(a.status === 'live'))
      .slice(0, 4)
      .map((creator) => ({
        id: creator.id,
        href: `/streamers/${creator.id}`,
        name: creator.name,
        game: creator.game,
        image: creator.avatar,
        live: creator.status === 'live',
      })),
    divisions,
    partners: sponsors,
  };
}
