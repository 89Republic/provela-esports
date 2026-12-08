import { Container } from '@/components/layout';
import { HScroll } from '@/components/blocks/h-scroll';
import { ImageTile } from '@/components/blocks/image-tile';
import { SectionTitle } from '@/components/blocks/section-title';
import { divisionHref, isCompetingTeam, topHonour } from '@/components/teams/team-display';
import type { Division } from '@/lib/types';
import { getDivisionHeroImage } from '@/lib/utils';

/** Pick Your World: one key-art tile per competing team, each with its top honour. */
export function TeamsBand({ divisions }: { divisions: Division[] }) {
  const teams = divisions.filter(isCompetingTeam);
  if (teams.length === 0) return null;

  // Three across when it divides evenly, otherwise 2 on tablet and 4 on desktop, so no tile sits alone.
  const grid = teams.length % 3 === 0 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="bg-void py-12 md:py-16">
      <Container>
        <SectionTitle title="Pick your world" href="/divisions" linkLabel="All teams" />
        <HScroll label="Teams" gridClassName={grid}>
          {teams.map((team) => (
            <ImageTile
              key={team.id}
              href={divisionHref(team)}
              image={getDivisionHeroImage(team)}
              eyebrow={team.game}
              title={team.name}
              honour={topHonour(team) || undefined}
            />
          ))}
        </HScroll>
      </Container>
    </section>
  );
}
