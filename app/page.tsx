import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { Hero } from '@/components/home/hero';
import { ResultsNewsBand } from '@/components/home/results-news-band';
import { FcxBand } from '@/components/home/fcx-band';
import { TeamsBand } from '@/components/home/teams-band';
import { BroadcastPartnersBand } from '@/components/home/broadcast-partners-band';
import { getSampleMatches } from '@/components/matches/sample-matches';
import { toMatchView, winsFirst } from '@/components/matches/to-match-view';
import { getSiteContent } from '@/lib/site-content';

export default async function Home() {
  const content = await getSiteContent();

  // Sample matches until Developer A's Matches query lands; only these lines change then.
  const toView = (status: 'live' | 'upcoming' | 'past', limit?: number) =>
    getSampleMatches({ status, limit }).map((match) => toMatchView(match, content.divisions));
  const [live] = toView('live', 1);
  const upcoming = toView('upcoming', 3);
  const results = winsFirst(toView('past'));

  return (
    <>
      <Navbar />
      <main>
        <Hero live={live} upcoming={upcoming} />
        <ResultsNewsBand results={results} articles={content.newsArticles} />
        <FcxBand events={content.fcx} />
        <TeamsBand divisions={content.divisions} />
        <BroadcastPartnersBand streamers={content.streamers} sponsors={content.sponsors} />
      </main>
      <Footer />
    </>
  );
}
