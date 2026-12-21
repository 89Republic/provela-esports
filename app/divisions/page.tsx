import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PageHeader, Container } from '@/components/layout';
import { ImageTile } from '@/components/blocks/image-tile';
import { divisionHref, isCompetingTeam, topHonour } from '@/components/teams/team-display';
import { getSiteContent } from '@/lib/site-content';
import { getDivisionHeroImage } from '@/lib/utils';
import { pageMetadata } from '@/lib/share-metadata';

export const metadata = pageMetadata({
  title: 'Teams | Provela Esports',
  description: 'Meet the Provela Esports teams competing in EA SPORTS FC, Call of Duty Mobile, eFootball and more.',
  path: '/divisions',
});

export default async function TeamsPage() {
  const content = await getSiteContent();
  const teams = content.divisions.filter(isCompetingTeam);

  return (
    <>
      <Navbar />
      <PageHeader title="Teams" subtitle="Our competitive teams, their squads and their honours" />
      <main className="py-12 sm:py-16 md:py-20">
        <Container>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {teams.map((team) => (
              <li key={team.id}>
                <ImageTile
                  href={divisionHref(team)}
                  image={getDivisionHeroImage(team)}
                  eyebrow={team.game}
                  title={team.name}
                  honour={topHonour(team) || undefined}
                />
              </li>
            ))}
          </ul>
        </Container>
      </main>
      <Footer />
    </>
  );
}
