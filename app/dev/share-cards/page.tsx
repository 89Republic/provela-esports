import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { metadata as fcxPage } from '@/app/fcx/page';
import { metadata as newsPage } from '@/app/news/page';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Container } from '@/components/layout';
import { SectionTitle } from '@/components/blocks/section-title';
import { isCreatorsDivision } from '@/components/teams/team-display';
import { creatorCard, eventCard, newsCard, teamCard } from '@/lib/share-card-content';
import { SITE_DESCRIPTION, SITE_NAME, SHARE_CARD_SIZE, shareCardPath, siteUrl } from '@/lib/share-metadata';
import { getSiteContent } from '@/lib/site-content';

export const metadata = { title: 'Share cards preview', robots: { index: false } };

interface Preview {
  /** Where the link goes, or nothing for a sample that has no page. */
  href?: string;
  card: string;
  title: string;
  description?: string;
}

/** Wording the live content may not have yet, to see how the card copes. */
const SAMPLES: Preview[] = [
  {
    title: 'A very long headline',
    card: `/dev/share-cards/sample?${new URLSearchParams({
      kicker: 'Announcements',
      title:
        'Provela Esports confirms an expanded FCX calendar for next season with four regional qualifiers and a LAN final in Accra',
      detail: '14 Jan 2027',
    })}`,
  },
  {
    title: 'One short word',
    card: `/dev/share-cards/sample?${new URLSearchParams({ kicker: 'eFootball', title: 'Shokunin' })}`,
  },
  {
    title: 'A picture that cannot be loaded',
    card: `/dev/share-cards/sample?${new URLSearchParams({
      kicker: 'Registration open',
      title: 'FCX Winter Cup',
      detail: '9 to 18 Jan 2027',
      prize: 'GH₵12,500',
      image: '/images/not-there.jpg',
    })}`,
  },
];

/** One link as a chat app shows it: the card, then the title, the text and the site. */
function Unfurl({ preview, host }: { preview: Preview; host: string }) {
  const body = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={preview.card}
        alt=""
        width={SHARE_CARD_SIZE.width}
        height={SHARE_CARD_SIZE.height}
        loading="lazy"
        className="block h-auto w-full"
      />
      <div className="px-4 py-3">
        <p className="line-clamp-2 text-[0.9375rem] font-semibold leading-5 text-cold">{preview.title}</p>
        {preview.description && (
          <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-4.5 text-muted-foreground">
            {preview.description}
          </p>
        )}
        <p className="mt-1.5 text-xs leading-4 text-muted-foreground">{preview.href ? `${host}${preview.href}` : host}</p>
      </div>
    </>
  );
  const frame = 'block overflow-hidden rounded-xl bg-card';
  return preview.href ? (
    <a href={preview.href} className={frame}>
      {body}
    </a>
  ) : (
    <div className={frame}>{body}</div>
  );
}

function Gallery({ title, previews, host }: { title: string; previews: Preview[]; host: string }) {
  if (previews.length === 0) return null;
  return (
    <Container>
      <SectionTitle title={title} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {previews.map((preview) => (
          <Unfurl key={preview.href ?? preview.card} preview={preview} host={host} />
        ))}
      </div>
    </Container>
  );
}

/**
 * Development-only gallery of every share card the site can produce, each shown the way
 * a chat app unfurls the link. Not served in production.
 */
export default async function ShareCardsPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  const content = await getSiteContent();
  const host = new URL(siteUrl()).host;

  // Section pages share the site-wide card and bring their own title and text.
  const section = (href: string, page: Metadata): Preview => ({
    href,
    card: shareCardPath(),
    title: String(page.openGraph?.title ?? ''),
    description: page.openGraph?.description,
  });
  const site: Preview[] = [
    { href: '/', card: shareCardPath(), title: SITE_NAME, description: SITE_DESCRIPTION },
    section('/news', newsPage),
    section('/fcx', fcxPage),
  ];
  const news: Preview[] = content.newsArticles.map((article) => ({
    href: `/news/${article.id}`,
    card: shareCardPath(`/news/${article.id}`, newsCard(article)),
    title: article.title,
    description: article.excerpt,
  }));
  const events: Preview[] = content.fcx.map((event) => ({
    href: `/fcx/${event.id}`,
    card: shareCardPath(`/fcx/${event.id}`, eventCard(event)),
    title: event.name,
    description: event.overview,
  }));
  const teams: Preview[] = content.divisions
    .filter((team) => !isCreatorsDivision(team))
    .map((team) => ({
      href: `/divisions/${team.id}`,
      card: shareCardPath(`/divisions/${team.id}`, teamCard(team)),
      title: team.name,
      description: team.tagline,
    }));
  const creators: Preview[] = content.streamers.map((creator) => ({
    href: `/streamers/${creator.id}`,
    card: shareCardPath(`/streamers/${creator.id}`, creatorCard(creator)),
    title: creator.name,
    description: creator.bio,
  }));

  return (
    <>
      <Navbar />
      <main className="mt-16 space-y-14 py-12">
        <Gallery title="Site and section pages" previews={site} host={host} />
        <Gallery title="News" previews={news} host={host} />
        <Gallery title="FCX events" previews={events} host={host} />
        <Gallery title="Teams" previews={teams} host={host} />
        <Gallery title="Creators" previews={creators} host={host} />
        <Gallery title="Edge cases" previews={SAMPLES} host={host} />
      </main>
      <Footer />
    </>
  );
}
