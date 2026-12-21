import type { Metadata } from 'next';

export const SITE_NAME = 'Provela Esports';
export const SITE_TITLE = 'Provela Esports | Premier Gaming Organization';
export const SITE_DESCRIPTION =
  'Provela Esports: competitive teams, FCX tournaments and creator-led broadcasts across EA FC, CODM, eFootball and more.';

/** Every share card is this size: the 1.91:1 shape WhatsApp, X, Facebook and Discord all show in full. */
export const SHARE_CARD_SIZE = { width: 1200, height: 630 };

/**
 * Bump when the card design changes. It is part of every card's address, so apps that
 * keep an old copy of a card fetch the new one.
 */
const SHARE_CARD_DESIGN = '1';

/**
 * Where the site is served from, without a trailing slash. Share previews need full
 * addresses, so this decides where they point: `SITE_URL` when set, otherwise the Vercel
 * deployment (the production domain in production, a preview's own address on a
 * preview), otherwise localhost.
 */
export function siteUrl(): string {
  const explicit = process.env.SITE_URL?.trim().replace(/\/+$/, '');
  if (explicit) return /^https?:\/\//i.test(explicit) ? explicit : `https://${explicit}`;

  const preview = process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  if (process.env.VERCEL_ENV === 'preview' && preview) return `https://${preview}`;

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (production) return `https://${production}`;

  return `http://localhost:${process.env.PORT || 3000}`;
}

/** A short, stable fingerprint of what a card shows. */
function fingerprint(shown: unknown): string {
  const text = SHARE_CARD_DESIGN + JSON.stringify(shown ?? '');
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Address of the card image for a page: "/news/open-cup" → "/og/news/open-cup?v=…".
 * With no page it is the site-wide card. `shown` is what the card displays; when that
 * changes the address changes with it, so an edited headline is never shared with the
 * old picture.
 */
export function shareCardPath(pagePath = '', shown?: unknown): string {
  return `/og${pagePath}?v=${fingerprint(shown)}`;
}

interface PageInput {
  /** The browser tab title, written in full: "News | Provela Esports". */
  title: string;
  /** How the link reads in a chat or feed, when that differs: the headline alone. */
  shareTitle?: string;
  description?: string;
  /**
   * The page's own path, e.g. "/news/open-cup". Only the root layout leaves it out: its
   * tags are the fallback for a page with none of its own, and must not claim an address.
   */
  path?: string;
  /** From `shareCardPath`. The site-wide card when left out. */
  card?: string;
  /** Set for news, so apps can show the date and author. */
  article?: { publishedTime?: string; author?: string; section?: string };
  /** False for pages that should stay out of search results. */
  index?: boolean;
}

/**
 * A page's title and description, plus the tags that make its link unfurl with a title,
 * a line of text and a large image.
 *
 * A page that sets `openGraph` replaces the layout's whole block rather than adding to
 * it, which is why this always writes the complete set.
 */
export function pageMetadata({
  title,
  shareTitle = title,
  description,
  path,
  card = shareCardPath(),
  article,
  index = true,
}: PageInput): Metadata {
  const shared = {
    siteName: SITE_NAME,
    url: path,
    title: shareTitle,
    description,
    images: [{ url: card, ...SHARE_CARD_SIZE, type: 'image/jpeg', alt: shareTitle }],
  };

  const published = article?.publishedTime ? new Date(article.publishedTime) : null;

  return {
    title,
    description,
    ...(index ? {} : { robots: { index: false } }),
    openGraph: article
      ? {
          ...shared,
          type: 'article',
          publishedTime: published && !Number.isNaN(published.getTime()) ? published.toISOString() : undefined,
          authors: article.author ? [article.author] : undefined,
          section: article.section,
        }
      : { ...shared, type: 'website' },
    // Title, text and image are filled in from openGraph; this asks for the large layout.
    twitter: { card: 'summary_large_image' },
  };
}
