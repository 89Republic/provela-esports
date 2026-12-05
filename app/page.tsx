import { Footer } from '@/components/footer';
import { FrontPage } from '@/components/home/front-page';
import { toFrontPageView } from '@/components/home/view';
import { Navbar } from '@/components/navbar';
import { formsEnabled } from '@/lib/forms';
import { getMatches } from '@/lib/matches';
import { getSiteContent } from '@/lib/site-content';

export default async function Home() {
  const now = new Date();
  const content = await getSiteContent();
  // The one matches query. It is empty in production until matches are stored somewhere
  // real, and the page then gives the space beside the image to FCX, or to the image alone.
  const matches = await getMatches({}, { divisions: content.divisions, now });

  const view = toFrontPageView({
    matches,
    divisions: content.divisions,
    events: content.fcx,
    news: content.newsArticles,
    streamers: content.streamers,
    sponsors: content.sponsors,
    registerOnSite: formsEnabled(),
    now,
  });

  return (
    <>
      <Navbar />
      <FrontPage view={view} />
      <Footer />
    </>
  );
}
