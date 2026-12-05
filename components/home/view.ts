import { gmtDayLabel, gmtTimeLabel } from '@/lib/gmt';
import { buildMatchBar } from '@/lib/home-layout';
import { matchOutcome } from '@/lib/match-status';
import type { Division, FeaturedMatch, Match, NewsArticle, Sponsor, Streamer, Tournament } from '@/lib/types';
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

export interface MatchPlateView {
  kind: 'next' | 'result';
  match: RailMatchView;
}

export interface MatchBarView {
  /** The match being played now: the lead cell, with Watch live. */
  live?: RailMatchView;
  /** With nothing live, the next fixture leads instead. */
  leadNext?: RailMatchView;
  /** True when there is nothing live and nothing ahead, so the lead cell says so. */
  noFixtures: boolean;
  /** Up to three: fixtures ahead first, then results. */
  plates: MatchPlateView[];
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
  /** Matches directly under the hero. Absent when there are none. */
  matchBar?: MatchBarView;
  /** Every division, for the "Pick Your World" wall. */
  divisions: Division[];
  /** Every FCX event, for the Command Center, which picks the one to feature itself. */
  tournaments: Tournament[];
  /** The featured faceoff from admin, shown when enabled. */
  featuredMatch?: FeaturedMatch;
  news: NewsItemView[];
  creators: CreatorView[];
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

function newsMeta(article: NewsArticle): string {
  return [article.category, formatShortDate(article.date)].filter(Boolean).join(' · ');
}

const latestFirst = (a: NewsArticle, b: NewsArticle) => new Date(b.date).getTime() - new Date(a.date).getTime();

export function toFrontPageView({
  matches,
  divisions,
  events,
  featuredMatch,
  news,
  streamers,
  sponsors,
}: {
  /** In `getMatches` order. */
  matches: Match[];
  divisions: Division[];
  events: Tournament[];
  featuredMatch?: FeaturedMatch;
  news: NewsArticle[];
  streamers: Streamer[];
  sponsors: Sponsor[];
}): FrontPageView {
  const bar = buildMatchBar(matches);
  const view = (match: Match) => toRailMatch(match, divisions);

  return {
    matchBar: bar && {
      live: bar.live && view(bar.live),
      leadNext: bar.leadNext && view(bar.leadNext),
      noFixtures: bar.noFixtures,
      plates: bar.plates.map((plate) => ({ kind: plate.kind, match: view(plate.match) })),
    },
    divisions,
    tournaments: events,
    featuredMatch: featuredMatch?.enabled ? featuredMatch : undefined,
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
    partners: sponsors,
  };
}
