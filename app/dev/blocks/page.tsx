import { notFound } from 'next/navigation';
import { CalendarDays, Trophy, Users } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Container } from '@/components/layout';
import { PrizePlate } from '@/components/prize-plate';
import { EmptyState } from '@/components/blocks/empty-state';
import { FeaturePanel } from '@/components/blocks/feature-panel';
import { HScroll } from '@/components/blocks/h-scroll';
import { ImageTile } from '@/components/blocks/image-tile';
import { MatchPlate } from '@/components/blocks/match-plate';
import { SectionTitle } from '@/components/blocks/section-title';
import { divisionHref } from '@/components/teams/team-display';
import { getSampleMatches } from '@/components/matches/sample-matches';
import { toMatchView } from '@/components/matches/to-match-view';
import { getSiteContent } from '@/lib/site-content';
import { getDivisionHeroImage } from '@/lib/utils';

export const metadata = { title: 'Blocks preview', robots: { index: false } };

/**
 * Development-only gallery of the Audit v2 shared blocks in every state, for
 * checking them at 390, 768 and 1440 px. Not served in production.
 */
export default async function BlocksPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  const content = await getSiteContent();
  const views = getSampleMatches().map((match) => toMatchView(match, content.divisions));
  const live = views.find((view) => view.state === 'live');
  const upcoming = views.filter((view) => view.state === 'upcoming');
  const results = views.filter((view) => view.state === 'result');
  const event = content.fcx[0];
  const team = content.divisions[0];

  return (
    <>
      <Navbar />
      <main className="mt-16 space-y-16 py-12">
        <Container>
          <SectionTitle title="Match plates" href="/matches" linkLabel="All matches" />
          {live && (
            <div className="corner-frame mb-8 max-w-xl">
              <div className="border border-cold/10 bg-abyss/60 p-5">
                <MatchPlate match={live} variant="feature" />
                <div className="mt-5">
                  {upcoming.slice(0, 2).map((view) => (
                    <MatchPlate key={view.id} match={view} variant="row" />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {live && <MatchPlate match={live} />}
            {upcoming.map((view) => (
              <MatchPlate key={view.id} match={view} />
            ))}
            {results.map((view) => (
              <MatchPlate key={view.id} match={view} />
            ))}
          </div>
        </Container>

        {event && (
          <Container>
            <SectionTitle title="Feature panel" href="/fcx" linkLabel="All FCX events" />
            <FeaturePanel
              eyebrow="Open now · Closes Sun 5 Jul"
              title={event.name}
              subtitle={event.overview}
              facts={[
                { label: 'Teams', value: '0 of 32' },
                { label: 'Dates', value: '8 to 19 Jul' },
                { label: 'Format', value: 'Single elimination' },
                { label: 'Game', value: event.game },
              ]}
              aside={<PrizePlate prizePool={event.prizePool} />}
              action={{ label: 'Register team', href: `/fcx/${event.id}` }}
              backgroundImage="/images/tournament.jpg"
            />
          </Container>
        )}

        <Container>
          <SectionTitle title="Image tiles" href="/divisions" linkLabel="All teams" />
          <HScroll label="Teams">
            {content.divisions.slice(0, 3).map((division) => (
              <ImageTile
                key={division.id}
                href={divisionHref(division)}
                image={getDivisionHeroImage(division)}
                eyebrow={division.game}
                title={division.name}
                honour={division.achievements[0] && `${division.achievements[0].title} · ${division.achievements[0].event}`}
              />
            ))}
          </HScroll>
          <div className="mt-8">
            <HScroll label="Creators" gridClassName="md:grid-cols-4" itemClassName="basis-[42%]">
              {content.streamers.slice(0, 4).map((streamer) => (
                <ImageTile
                  key={streamer.id}
                  shape="poster"
                  href={`/streamers/${streamer.id}`}
                  image={streamer.avatar}
                  title={streamer.name}
                  eyebrow={streamer.game}
                  badge={streamer.status === 'live' ? 'live' : undefined}
                />
              ))}
            </HScroll>
          </div>
        </Container>

        <Container>
          <SectionTitle title="Empty states" />
          <div className="border border-cold/10">
            <EmptyState
              icon={CalendarDays}
              title={`No upcoming matches for ${team?.name ?? 'this team'}`}
              body="Fixtures appear here once they are scheduled."
              action={{ label: 'Show all teams', href: '/divisions' }}
            />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <EmptyState compact icon={Users} title="No teams yet" body="Registered teams are listed here. 32 places are open." />
            <EmptyState compact icon={Trophy} title="Bracket not drawn yet" body="The draw is published after registration closes." />
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
