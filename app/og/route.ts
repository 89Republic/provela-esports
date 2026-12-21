import { renderShareCard } from '@/lib/share-card';

// The site-wide card shows nothing that changes, so it is drawn once at build time.
export const dynamic = 'force-static';

export function GET() {
  return renderShareCard();
}
