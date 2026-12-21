import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PageHeader, Container, GridSection } from '@/components/layout';
import { TournamentCard } from '@/components/cards';
import { getSiteContent } from '@/lib/site-content';
import { pageMetadata } from '@/lib/share-metadata';

export const metadata = pageMetadata({
  title: 'FCX | Provela Esports',
  description: 'Discover upcoming, active, and past FCX competitions with massive prize pools.',
  path: '/fcx',
});

export default async function FcxPage() {
  const content = await getSiteContent();
  const upcoming = content.fcx.filter((t) => t.status === 'upcoming');
  const active = content.fcx.filter((t) => t.status === 'active');
  const past = content.fcx.filter((t) => t.status === 'past');

  return (
    <>
      <Navbar />
      <PageHeader
        title="FCX"
        subtitle="Provela's tournament engine — world-class competitions with amazing prizes"
      />
      <main className="py-12 sm:py-16 md:py-20">
        <Container>
          {active.length > 0 && (
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-foreground mb-8">Active</h2>
              <GridSection cols={3}>
                {active.map((tournament) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </GridSection>
            </div>
          )}

          {upcoming.length > 0 && (
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-foreground mb-8">Upcoming</h2>
              <GridSection cols={3}>
                {upcoming.map((tournament) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </GridSection>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-8">Past</h2>
              <GridSection cols={3}>
                {past.map((tournament) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </GridSection>
            </div>
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
