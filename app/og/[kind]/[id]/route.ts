import { isCreatorsDivision } from '@/components/teams/team-display';
import { renderShareCard } from '@/lib/share-card';
import { creatorCard, eventCard, newsCard, teamCard, type ShareCardContent } from '@/lib/share-card-content';
import { getSiteContent, type SiteContent } from '@/lib/site-content';

/**
 * The card for one page, at the page's own path under /og:
 * /og/news/:id, /og/fcx/:id, /og/divisions/:id, /og/streamers/:id.
 */
function cardFor(kind: string, id: string, content: SiteContent): ShareCardContent | null {
  switch (kind) {
    case 'news': {
      const article = content.newsArticles.find((item) => item.id === id);
      return article ? newsCard(article) : null;
    }
    case 'fcx': {
      const event = content.fcx.find((item) => item.id === id);
      return event ? eventCard(event) : null;
    }
    case 'divisions': {
      const team = content.divisions.find((item) => item.id === id);
      // The creators division has no team page of its own, so it has no card either.
      return team && !isCreatorsDivision(team) ? teamCard(team) : null;
    }
    case 'streamers': {
      const creator = content.streamers.find((item) => item.id === id);
      return creator ? creatorCard(creator) : null;
    }
    default:
      return null;
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const card = cardFor(kind, id, await getSiteContent());
  if (!card) return new Response('Not found', { status: 404 });
  return renderShareCard(card, new URL(request.url).origin);
}
