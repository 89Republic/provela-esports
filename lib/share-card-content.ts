import { formatSpan, gmtDay } from '@/lib/date-range';
import { getEventStatus, type EventStatus } from '@/lib/event-status';
import { championOf } from '@/lib/tournament-display';
import type { Division, NewsArticle, Streamer, Tournament } from '@/lib/types';
import { formatPrizePool, getDivisionHeroImage, parsePrizeAmount } from '@/lib/utils';

/** What one share card says. Plain data, so a page can fingerprint it and the image route can draw it. */
export interface ShareCardContent {
  /** The one thing the card is about. */
  title: string;
  /** A short line above the title: what kind of thing this is, or its state. */
  kicker?: string;
  /** A short line below the title: when. */
  detail?: string;
  /** Prize money, drawn in gold beside the detail. */
  prize?: string;
  /** Picture behind the text: a site path or a full address. The stage art stands in when it is missing. */
  image?: string;
}

/**
 * The site-wide card says what the homepage hero says (components/scenes/hero-scene.tsx):
 * the question, with its second line in Provela blue, and the line beneath it.
 * Change the hero's words and these should follow.
 */
export const SITE_CARD = {
  headline: ['Are you', 'competitive?'],
  blurb:
    'Elite tournaments, creator-led broadcasts, and competitive divisions across EA FC, CODM, eFootball, and beyond.',
} as const;

const LONG_DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** The GMT day of an instant, or '' for a date that cannot be read. */
function dayOf(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : gmtDay(date);
}

export function newsCard(article: NewsArticle): ShareCardContent {
  const date = new Date(article.date);
  return {
    kicker: article.category,
    title: article.title,
    detail: Number.isNaN(date.getTime()) ? undefined : LONG_DATE.format(date),
    image: article.image,
  };
}

const EVENT_STATE: Record<EventStatus, string> = {
  open: 'Registration open',
  live: 'Under way',
  upcoming: 'Coming up',
  past: 'Finished',
};

export function eventCard(event: Tournament, now: Date = new Date()): ShareCardContent {
  const status = getEventStatus(event, now);
  const champion = status === 'past' ? championOf(event) : '';
  return {
    kicker: champion ? `Won by ${champion}` : EVENT_STATE[status],
    title: event.name,
    detail: formatSpan(dayOf(event.startDate), dayOf(event.endDate)) || undefined,
    prize: parsePrizeAmount(event.prizePool) === null ? undefined : formatPrizePool(event.prizePool),
    image: event.image,
  };
}

export function teamCard(team: Division): ShareCardContent {
  return {
    kicker: team.game,
    title: team.name,
    image: getDivisionHeroImage(team),
  };
}

export function creatorCard(creator: Streamer): ShareCardContent {
  return {
    kicker: 'Provela Creators',
    title: creator.name,
    detail: creator.game || undefined,
    image: creator.avatar,
  };
}
