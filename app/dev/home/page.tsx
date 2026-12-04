import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/footer';
import { FrontPage } from '@/components/home/front-page';
import { toFrontPageView } from '@/components/home/view';
import { Navbar } from '@/components/navbar';
import { matchFixtures } from '@/lib/match-fixtures';
import { sortMatches } from '@/lib/match-filters';
import { withStatus } from '@/lib/match-status';
import { getSiteContent } from '@/lib/site-content';
import type { Match, Tournament } from '@/lib/types';

export const metadata = { title: 'Front page states', robots: { index: false } };

const DAY_MS = 24 * 60 * 60 * 1000;

const STATES = {
  live: 'Live match',
  next: 'Next fixture leads',
  results: 'Results only',
  fcx: 'No matches, event open',
  none: 'No matches, no open event',
  quiet: 'Matches, no FCX at all',
  strip: 'Matches, event under way only',
  empty: 'Nothing but teams',
} as const;

type StateKey = keyof typeof STATES;

/** UTC ISO for `days` from `now` at hh:mm GMT. */
function at(now: Date, days: number, hh: number, mm = 0): string {
  const date = new Date(now.getTime() + days * DAY_MS);
  date.setUTCHours(hh, mm, 0, 0);
  return date.toISOString();
}

/** The demo Open Cup moved so it is open today, with twelve teams entered. */
function openEvent(base: Tournament | undefined, now: Date): Tournament[] {
  if (!base) return [];
  return [
    {
      ...base,
      startDate: at(now, 15, 19),
      endDate: at(now, 26, 22),
      registrationOpen: true,
      participants: Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, name: `Team ${i + 1}`, type: 'team' as const })),
      schedule: [
        { id: 's1', label: 'Registration Closes', stage: 'Pre-event', date: at(now, 12, 23, 59) },
        { id: 's2', label: 'Round of 32', stage: 'Bracket', date: at(now, 15, 19) },
        { id: 's3', label: 'Final', stage: 'Bracket', date: at(now, 26, 21) },
      ],
    },
  ];
}

/** The demo Pro Series moved so it is being played today. */
function underWayEvent(base: Tournament | undefined, now: Date): Tournament[] {
  if (!base) return [];
  return [
    {
      ...base,
      startDate: at(now, -20, 18),
      endDate: at(now, 10, 22),
      registrationOpen: false,
      schedule: [{ id: 's3', label: 'Grand Final', stage: 'Playoffs', date: at(now, 10, 21) }],
    },
  ];
}

/**
 * Development-only: the front page in each of its states. Local data always has a live
 * match and no open event, so the real page can only ever show one of them. Add
 * `&chrome=0` to hide the state picker for a clean screenshot. Not served in production.
 */
export default async function FrontPageStates({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; chrome?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const params = await searchParams;
  const state: StateKey = params.state && params.state in STATES ? (params.state as StateKey) : 'live';
  const now = new Date();
  const content = await getSiteContent();

  const all: Match[] = sortMatches(matchFixtures(now).map((record) => withStatus(record, now)));
  const matches =
    state === 'live' || state === 'quiet'
      ? all
      : state === 'next' || state === 'strip'
        ? all.filter((match) => match.status !== 'live')
        : state === 'results'
          ? all.filter((match) => match.status === 'past')
          : [];

  const open = openEvent(
    content.fcx.find((event) => event.id === 'fcx-open-cup-july'),
    now,
  );
  const underWay = underWayEvent(
    content.fcx.find((event) => event.id === 'fcx-pro-series-s2'),
    now,
  );
  const events =
    state === 'quiet' || state === 'empty'
      ? []
      : state === 'none' || state === 'strip'
        ? underWay
        : [...open, ...underWay];

  const bare = state === 'empty';
  const view = toFrontPageView({
    matches,
    divisions: content.divisions,
    events,
    news: bare ? [] : content.newsArticles,
    streamers: bare ? [] : content.streamers,
    sponsors: bare ? [] : content.sponsors,
    registerOnSite: true,
    now,
  });

  return (
    <>
      <Navbar />
      <FrontPage view={view} />
      <Footer />
      {params.chrome !== '0' && (
        <nav
          aria-label="Front page states"
          className="fixed bottom-20 left-3 z-[70] flex max-w-[calc(100vw-1.5rem)] flex-wrap gap-1 border border-cold/10 bg-void/95 p-1.5 md:bottom-3"
        >
          {(Object.keys(STATES) as StateKey[]).map((key) => (
            <Link
              key={key}
              href={`/dev/home?state=${key}`}
              aria-current={key === state ? 'page' : undefined}
              className="px-2.5 py-1.5 text-[0.8125rem] font-medium leading-4.5 text-body-copy hover:text-cold aria-[current=page]:bg-provela aria-[current=page]:text-void"
            >
              {STATES[key]}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
