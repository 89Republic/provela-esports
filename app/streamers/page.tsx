import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PageHeader, Container } from '@/components/layout';
import { CreatorCard, CreatorGrid } from '@/components/creators/creator-card';
import { sectionTitleClass } from '@/components/home/styles';
import { getSiteContent } from '@/lib/site-content';
import { pageMetadata } from '@/lib/share-metadata';

export const metadata = pageMetadata({
  title: 'Creators | Provela Esports',
  description: 'Follow Provela creators and watch the best esports content live on Twitch, YouTube, TikTok, Kick, and more.',
  path: '/streamers',
});

export default async function StreamersPage() {
  const content = await getSiteContent();
  const liveStreamers = content.streamers.filter((s) => s.status === 'live');
  const offlineStreamers = content.streamers.filter((s) => s.status === 'offline');

  return (
    <>
      <Navbar />
      <PageHeader
        title="Creators"
        subtitle="Follow Provela creators and watch live content"
      />
      <main className="py-12 sm:py-16 md:py-20">
        <Container>
          {liveStreamers.length > 0 && (
            <section aria-labelledby="creators-live" className="mb-14">
              <h2 id="creators-live" className={`${sectionTitleClass} mb-6 flex items-center gap-2.5`}>
                <span aria-hidden className="live-dot size-2 rounded-full bg-signal" />
                Live now
              </h2>
              <CreatorGrid>
                {liveStreamers.map((streamer) => (
                  <CreatorCard key={streamer.id} creator={streamer} />
                ))}
              </CreatorGrid>
            </section>
          )}

          {offlineStreamers.length > 0 && (
            <section aria-labelledby="creators-offline">
              <h2 id="creators-offline" className={`${sectionTitleClass} mb-6`}>
                Offline
              </h2>
              <CreatorGrid>
                {offlineStreamers.map((streamer) => (
                  <CreatorCard key={streamer.id} creator={streamer} />
                ))}
              </CreatorGrid>
            </section>
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
