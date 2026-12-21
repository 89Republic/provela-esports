import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, CalendarDays, Trophy } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Container } from '@/components/layout';
import { EmptyState } from '@/components/blocks/empty-state';
import { MatchPlate } from '@/components/blocks/match-plate';
import { SectionTitle } from '@/components/blocks/section-title';
import { monoLabelClass } from '@/components/blocks/styles';
import { toMatchView } from '@/components/matches/to-match-view';
import { isReady } from '@/components/site/nav-config';
import { PersonTile } from '@/components/teams/person-tile';
import { isCreatorsDivision, isCreatorsDivisionId, tagInitials } from '@/components/teams/team-display';
import { getMatches } from '@/lib/matches';
import { teamCard } from '@/lib/share-card-content';
import { pageMetadata, shareCardPath } from '@/lib/share-metadata';
import { getSiteContent } from '@/lib/site-content';
import type { Division, NewsArticle } from '@/lib/types';
import { formatShortDate, getDivisionHeroImage } from '@/lib/utils';

interface TeamPageProps {
  params: Promise<{ id: string }>;
}

async function findTeam(id: string) {
  const content = await getSiteContent();
  return { content, team: content.divisions.find((division) => division.id === id) };
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  const { id } = await params;
  const { team } = await findTeam(id);
  if (isCreatorsDivisionId(id) || (team && isCreatorsDivision(team))) {
    return { title: 'Creators | Provela Esports' };
  }
  if (!team) return { title: 'Team not found | Provela Esports' };

  const path = `/divisions/${team.id}`;
  return pageMetadata({
    title: `${team.name} | Provela Esports`,
    shareTitle: team.name,
    description: team.tagline || undefined,
    path,
    card: shareCardPath(path, teamCard(team)),
  });
}

/** "Provela Shokunin" → "Shokunin", for "All Shokunin matches". */
function shortName(name: string) {
  return name.replace(/^provela[\s-]+/i, '').trim() || name;
}

/**
 * Articles that mention the team by name. A stopgap until news articles carry a
 * team tag (to raise with Developer A).
 */
function relatedNews(team: Division, articles: NewsArticle[]): NewsArticle[] {
  const names = [team.name, shortName(team.name)].map((name) => name.toLowerCase());
  return articles
    .filter((article) => {
      const text = `${article.title} ${article.excerpt}`.toLowerCase();
      return names.some((name) => name.length > 2 && text.includes(name));
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);
}

function nameInitials(name: string) {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] ?? '') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase() || '–';
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;
  const { content, team } = await findTeam(id);
  if (isCreatorsDivisionId(id) || (team && isCreatorsDivision(team))) {
    redirect('/streamers');
  }
  if (!team) notFound();

  const heroImage = encodeURI(getDivisionHeroImage(team));
  const honours = team.achievements.filter((achievement) => achievement.title.trim()).slice(0, 2);

  const now = new Date();
  const [live, upcoming, past] = await Promise.all([
    getMatches({ teamId: team.id, status: 'live', limit: 1 }, { divisions: content.divisions, now }),
    getMatches({ teamId: team.id, status: 'upcoming', limit: 3 }, { divisions: content.divisions, now }),
    getMatches({ teamId: team.id, status: 'past', limit: 1 }, { divisions: content.divisions, now }),
  ]);
  const matches = [...live, ...upcoming, ...past].map((match) => toMatchView(match, content.divisions));

  const staff = [
    team.staff?.headCoach && { ...team.staff.headCoach, role: 'Head coach' },
    team.staff?.teamManager && { ...team.staff.teamManager, role: 'Team manager' },
  ].filter((member): member is { name: string; photo?: string; role: string } => Boolean(member));

  const news = relatedNews(team, content.newsArticles);
  const matchesLink = isReady('/matches') ? `/matches?team=${encodeURIComponent(team.id)}` : undefined;

  return (
    <>
      <Navbar />

      <header className="relative mt-16 overflow-hidden border-b border-cold/10">
        <div aria-hidden className="absolute inset-0 bg-cover bg-[center_30%]" style={{ backgroundImage: `url("${heroImage}")` }} />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,var(--void-black)_10%,oklch(0.045_0.012_255/0.8)_50%,oklch(0.045_0.012_255/0.45)),linear-gradient(to_top,var(--void-black),transparent_60%)]"
        />
        <Container className="relative py-8 md:py-12 lg:py-14">
          <Link
            href="/divisions"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-body-copy transition-colors hover:text-cold md:min-h-0"
          >
            <ArrowLeft aria-hidden className="size-4" />
            All teams
          </Link>
          <p className={`${monoLabelClass} mt-4 md:mt-6`}>{team.game}</p>
          <h1 className="mt-2 font-gaming text-4xl font-bold uppercase leading-[0.95] tracking-tight text-cold sm:text-5xl lg:text-6xl">
            {team.name}
          </h1>
          {team.tagline && <p className="mt-3 max-w-xl text-base text-body-copy">{team.tagline}</p>}
          {honours.length > 0 && (
            <ul className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {honours.map((honour) => (
                <li
                  key={`${honour.title}-${honour.year}`}
                  className="flex items-center gap-3 border border-cold/15 bg-void/70 px-3 py-2"
                >
                  <Trophy aria-hidden className="size-4 shrink-0 text-cold/80" />
                  <span>
                    <span className="block text-sm text-cold">{honour.title}</span>
                    <span className={`${monoLabelClass} block text-[0.625rem]`}>
                      {[honour.event, honour.year].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </header>

      <main className="py-10 md:py-14">
        {/* Phones and tablets read Matches, Squad, Staff, News top to bottom; from 1024px
            Squad and Staff sit left with Matches and News in a side column. */}
        <Container className="flex flex-col gap-12 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
          <div className="contents lg:flex lg:flex-col lg:gap-12">
            <section className="order-2 lg:order-none">
              <SectionTitle title="Squad" />
              {team.roster.length > 0 ? (
                <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
                  {team.roster.map((player) => (
                    <PersonTile
                      key={player.id}
                      title={player.tag || player.name}
                      subtitle={player.tag ? player.name : undefined}
                      role={player.role}
                      photo={player.avatar}
                      initials={tagInitials(player.tag || player.name)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-body-copy">The squad will be announced soon.</p>
              )}
            </section>

            {staff.length > 0 && (
              <section className="order-3 lg:order-none">
                <SectionTitle title="Staff" />
                <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
                  {staff.map((member) => (
                    <PersonTile
                      key={member.role}
                      title={member.name}
                      role={member.role}
                      photo={member.photo}
                      initials={nameInitials(member.name)}
                    />
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="contents lg:flex lg:flex-col lg:gap-12">
            <section className="order-1 lg:order-none">
              <SectionTitle
                title="Matches"
                href={matchesLink}
                linkLabel={`All ${shortName(team.name)} matches`}
              />
              {matches.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
                  {matches.map((match) => (
                    <MatchPlate key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <div className="border border-cold/10">
                  <EmptyState
                    icon={CalendarDays}
                    title={`No upcoming matches for ${team.name}`}
                    body="Fixtures appear here once they are scheduled."
                  />
                </div>
              )}
            </section>

            {news.length > 0 && (
              <section className="order-4 lg:order-none">
                <SectionTitle title="News" href="/news" linkLabel="All news" />
                <ul>
                  {news.map((article) => (
                    <li key={article.id} className="border-t border-cold/10 first:border-t-0">
                      <Link href={`/news/${article.id}`} className="group block py-3">
                        <p className={monoLabelClass}>
                          {article.category}
                          {formatShortDate(article.date) && ` · ${formatShortDate(article.date)}`}
                        </p>
                        <p className="mt-1 text-sm text-cold transition-colors group-hover:text-provela">
                          {article.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </>
  );
}
