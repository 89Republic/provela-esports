import { renderShareCard } from '@/lib/share-card';

/**
 * Development-only: draws a card from the query string, for trying wording the site's
 * content does not have yet (a very long headline, a missing picture).
 * /dev/share-cards/sample?title=…&kicker=…&detail=…&prize=…&image=…
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production') return new Response('Not found', { status: 404 });

  const url = new URL(request.url);
  const text = (name: string) => url.searchParams.get(name)?.trim() || undefined;
  return renderShareCard(
    {
      title: text('title') ?? 'Sample headline',
      kicker: text('kicker'),
      detail: text('detail'),
      prize: text('prize'),
      image: text('image'),
    },
    url.origin,
  );
}
