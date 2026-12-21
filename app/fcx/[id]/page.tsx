import type { Metadata } from 'next';
import { cache } from 'react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PageHeader, Container, backLinkClass, backLinkArrowClass } from '@/components/layout';
import { eventCard } from '@/lib/share-card-content';
import { pageMetadata, shareCardPath } from '@/lib/share-metadata';
import { getSiteContent } from '@/lib/site-content';
import { formatPrizePool } from '@/lib/utils';
import { isRegistrationOpen, prizeContext, teamsCount } from '@/lib/tournament-display';
import { PrizePlate } from '@/components/prize-plate';
import { RegisteredTeams, SlotsCard, registerButtonClass } from '@/components/fcx-participants';
import Link from 'next/link';
import { ArrowLeft, Calendar, Trophy, Users } from 'lucide-react';

interface FcxDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

/** One content load per request, shared by the page and its metadata. */
const findEvent = cache(async (id: string) => {
  const content = await getSiteContent();
  return content.fcx.find((t) => t.id === id);
});

export async function generateMetadata(props: FcxDetailPageProps): Promise<Metadata> {
  const { id } = await props.params;
  const event = await findEvent(id);
  if (!event) return { title: 'FCX Event Not Found | Provela Esports', robots: { index: false } };

  const path = `/fcx/${event.id}`;
  return pageMetadata({
    title: `${event.name} | Provela Esports`,
    shareTitle: event.name,
    description: event.overview || undefined,
    path,
    card: shareCardPath(path, eventCard(event)),
  });
}

export default async function FcxDetailPage(props: FcxDetailPageProps) {
  const params = await props.params;
  const tournament = await findEvent(params.id);

  if (!tournament) {
    return (
      <>
        <Navbar />
        <PageHeader title="FCX Event Not Found" />
        <div className="py-20">
          <Container className="text-center">
            <p className="text-muted-foreground mb-4">We couldn&apos;t find the FCX event you&apos;re looking for.</p>
            <Link href="/fcx" className={backLinkClass}>
              <ArrowLeft className={backLinkArrowClass} />
              Back to FCX
            </Link>
          </Container>
        </div>
        <Footer />
      </>
    );
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const statusBadge =
    tournament?.status === 'active'
      ? 'bg-primary/20 text-primary'
      : tournament?.status === 'upcoming'
        ? 'bg-provela/18 text-provela'
        : 'bg-muted text-muted-foreground';
  const capacity = tournament.capacity || undefined;

  return (
    <>
      <Navbar />
      <div className="relative mt-16 h-56 overflow-hidden bg-cover bg-center sm:h-72 md:h-80" style={{ backgroundImage: `url(${tournament.image})` }}>
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 flex items-end">
          <Container className="w-full pb-6 sm:pb-8">
            <div className={`mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize sm:mb-4 ${statusBadge}`}>
              {tournament.status}
            </div>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl md:text-4xl lg:text-5xl">{tournament.name}</h1>
          </Container>
        </div>
      </div>

      <main className="py-12 sm:py-16 md:py-20">
        <Container>
          <div className="grid gap-8 md:grid-cols-3 md:gap-12">
            <div className="md:col-span-2">
              <div className="mb-8 rounded-lg border border-border bg-card p-4 sm:p-6 md:p-8">
                <h2 className="mb-4 text-xl font-bold text-foreground sm:text-2xl">Event Details</h2>
                <p className="mb-3 text-base text-muted-foreground sm:text-lg">{tournament.overview}</p>
                <p className="mb-6 text-sm text-muted-foreground sm:text-base">{tournament.format}</p>

                <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-primary mb-2">
                      <Calendar className="w-5 h-5" />
                      <span className="text-sm font-semibold">Dates</span>
                    </div>
                    <p className="text-foreground font-semibold">
                      {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
                    </p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-primary mb-2">
                      <Trophy className="w-5 h-5" />
                      <span className="text-sm font-semibold">Prize Pool</span>
                    </div>
                    <p className="text-foreground font-semibold">{formatPrizePool(tournament.prizePool)}</p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-primary mb-2">
                      <Users className="w-5 h-5" />
                      <span className="text-sm font-semibold">Participants</span>
                    </div>
                    <p className="text-foreground font-semibold">
                      {capacity ? teamsCount(tournament) : `${tournament.participants.length} Teams`}
                    </p>
                  </div>
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-primary mb-2">
                      <span className="text-sm font-semibold">Division</span>
                    </div>
                    <p className="text-foreground font-semibold">{tournament.division}</p>
                  </div>
                </div>

                {(capacity || tournament.participants.length > 0) && (
                  <>
                    <h3 className="text-xl font-bold text-foreground mb-4">Participants</h3>
                    <div className="mb-8 flex flex-col gap-3">
                      <RegisteredTeams participants={tournament.participants} />
                      {capacity ? <SlotsCard tournament={{ ...tournament, capacity }} /> : null}
                    </div>
                  </>
                )}

                <h3 className="text-xl font-bold text-foreground mb-4">Standings</h3>
                <div className="bg-background rounded-lg p-6 space-y-3">
                  {tournament.standings.length === 0 && (
                    <p className="text-muted-foreground">Standings will be published once bracket play starts.</p>
                  )}
                  {tournament.standings.map((row) => (
                    <div key={row.rank} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 text-xs sm:gap-4 sm:text-sm">
                      <span className="font-semibold text-primary">#{row.rank}</span>
                      <span className="truncate font-medium text-foreground">{row.name}</span>
                      <span className="text-muted-foreground">P:{row.played}</span>
                      <span className="font-semibold text-foreground">{row.points} pts</span>
                    </div>
                  ))}
                </div>

                <h3 className="text-xl font-bold text-foreground mb-4 mt-8">Schedule</h3>
                <div className="bg-background rounded-lg p-6 space-y-3">
                  {tournament.schedule.map((match) => (
                    <div key={match.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{match.label}</p>
                        <p className="text-sm text-muted-foreground">{match.stage}</p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-primary">{formatDate(match.date)}</span>
                    </div>
                  ))}
                </div>

                <h3 className="text-xl font-bold text-foreground mb-4 mt-8">Recent Results</h3>
                <div className="bg-background rounded-lg p-6 space-y-2">
                  {tournament.results.length === 0 && (
                    <p className="text-muted-foreground">Results will appear here after the first match day.</p>
                  )}
                  {tournament.results.map((result, idx) => (
                    <p key={idx} className="text-foreground">{result}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-1">
              {/* Quick Info: the prize is the card's header (gold, once), then two key–value rows */}
              <div className="sticky top-20 overflow-hidden rounded-lg border border-border bg-card sm:top-24">
                <PrizePlate
                  variant="header"
                  prizePool={tournament.prizePool}
                  context={prizeContext(tournament)}
                />
                <div className="px-5 pb-5">
                  <dl className="mb-4">
                    <div className="flex items-center justify-between gap-3 border-b border-border py-3">
                      <dt className="text-base text-muted-foreground">Status</dt>
                      <dd
                        className={`rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold leading-4.5 capitalize ${statusBadge}`}
                      >
                        {tournament.status}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-border py-3">
                      <dt className="text-base text-muted-foreground">Teams</dt>
                      <dd className="text-base font-medium text-foreground tabular-nums">{teamsCount(tournament)}</dd>
                    </div>
                  </dl>
                  <button type="button" className={registerButtonClass}>
                    {isRegistrationOpen(tournament) ? 'Register Team' : 'Registration Closed'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-8 mt-12">
            <Link href="/fcx" className={backLinkClass}>
              <ArrowLeft className={backLinkArrowClass} />
              Back to FCX
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
