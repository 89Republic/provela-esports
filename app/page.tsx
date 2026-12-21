import { Footer } from '@/components/footer';
import { FrontPage } from '@/components/home/front-page';
import { toFrontPageView } from '@/components/home/view';
import { Navbar } from '@/components/navbar';
import { getMatches } from '@/lib/matches';
import { getSiteContent } from '@/lib/site-content';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, pageMetadata } from '@/lib/share-metadata';

export const metadata = pageMetadata({
  title: SITE_TITLE,
  shareTitle: SITE_NAME,
  description: SITE_DESCRIPTION,
  path: '/',
});

export default async function Home() {
  const now = new Date();
  const content = await getSiteContent();
  // The one matches query. It is empty in production until matches are stored somewhere
  // real, and the page then simply has no match bar under the hero.
  const matches = await getMatches({}, { divisions: content.divisions, now });

  const view = toFrontPageView({
    matches,
    divisions: content.divisions,
    events: content.fcx,
    featuredMatch: content.featuredMatch,
    news: content.newsArticles,
    streamers: content.streamers,
    sponsors: content.sponsors,
  });

  return (
    <>
      <Navbar />
      <FrontPage view={view} />
      <Footer />
    </>
  );
}
