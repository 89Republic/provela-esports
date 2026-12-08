import { NEWS_ARTICLES } from '@/lib/constants';
import { generateObjectId, isUniqueViolation, query } from '@/lib/db';
import type { NewsArticle } from '@/lib/types';

export const NEWS_COLLECTION = 'newsArticles';

const NEWS_CATEGORIES = ['Announcements', 'Results', 'Tournaments', 'Community'] as const;

export interface NewsDocument extends NewsArticle {
  createdAt: Date;
  updatedAt: Date;
}

export type NewsInsert = NewsDocument;

interface NewsRow extends Record<string, unknown> {
  _id: string;
  id: string;
  title: string;
  excerpt: string | null;
  image: string | null;
  date: string | null;
  author: string | null;
  category: string | null;
  content: unknown;
  published: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

function normalizeCategory(value: unknown): NewsArticle['category'] {
  if (typeof value === 'string' && NEWS_CATEGORIES.includes(value as NewsArticle['category'])) {
    return value as NewsArticle['category'];
  }
  return 'Announcements';
}

function parsePublished(value: unknown, fallback = true): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 0 || value === '0' || value === 'false' || value === 'off') return false;
  if (value === 1 || value === '1' || value === 'true' || value === 'on') return true;
  return fallback;
}

function normalizeNewsArticle(candidate: Partial<NewsArticle>): NewsArticle {
  return {
    id: typeof candidate.id === 'string' ? candidate.id.trim() : '',
    title: typeof candidate.title === 'string' ? candidate.title.trim() : '',
    excerpt: typeof candidate.excerpt === 'string' ? candidate.excerpt.trim() : '',
    image: typeof candidate.image === 'string' ? candidate.image.trim() : '',
    date: typeof candidate.date === 'string' && candidate.date.trim()
      ? candidate.date.trim()
      : new Date().toISOString().slice(0, 10),
    author: typeof candidate.author === 'string' ? candidate.author.trim() : '',
    category: normalizeCategory(candidate.category),
    content: Array.isArray(candidate.content)
      ? candidate.content.map((paragraph) => String(paragraph).trim()).filter(Boolean)
      : [],
    published: parsePublished(candidate.published),
  };
}

export function toNewsArticle(row: NewsRow | (NewsDocument & { _id?: unknown })): NewsArticle {
  return normalizeNewsArticle({
    id: row.id,
    title: row.title,
    excerpt: row.excerpt ?? '',
    image: row.image ?? '',
    date: row.date ?? '',
    author: row.author ?? '',
    category: normalizeCategory(row.category),
    content: Array.isArray(row.content) ? row.content.map(String) : [],
    published: Boolean(row.published),
  });
}

async function insertNewsRow(article: NewsArticle, createdAt: Date, updatedAt: Date) {
  await query(
    `INSERT INTO "newsArticles" (
       _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12)`,
    [
      generateObjectId(),
      article.id,
      article.title,
      article.excerpt,
      article.image,
      article.date,
      article.author,
      article.category,
      JSON.stringify(article.content),
      article.published,
      createdAt,
      updatedAt,
    ],
  );
}

export async function ensureNewsSeeded() {
  const countRows = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM "newsArticles"`,
  );
  if ((countRows[0]?.count ?? 0) > 0) return;

  const now = new Date();
  for (const raw of NEWS_ARTICLES) {
    try {
      await insertNewsRow(normalizeNewsArticle(raw), now, now);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
}

export async function listNewsArticles(): Promise<NewsArticle[]> {
  await ensureNewsSeeded();
  const rows = await query<NewsRow>(
    `SELECT _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"
     FROM "newsArticles"
     ORDER BY date DESC`,
  );
  return rows.map(toNewsArticle);
}

export async function listPublishedNewsArticles(): Promise<NewsArticle[]> {
  await ensureNewsSeeded();
  const rows = await query<NewsRow>(
    `SELECT _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"
     FROM "newsArticles"
     WHERE published = true
     ORDER BY date DESC`,
  );
  return rows.map(toNewsArticle);
}

export async function findNewsById(id: string): Promise<NewsArticle | null> {
  await ensureNewsSeeded();
  const rows = await query<NewsRow>(
    `SELECT _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"
     FROM "newsArticles"
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  return rows[0] ? toNewsArticle(rows[0]) : null;
}

export async function createNewsArticle(input: Partial<NewsArticle>): Promise<NewsArticle> {
  const article = normalizeNewsArticle(input);
  if (!article.title || !article.excerpt || !article.image || !article.author) {
    throw new Error('Title, excerpt, image, and author are required.');
  }

  if (!article.id) {
    article.id = `news-${Date.now()}`;
  }

  const existing = await query<{ id: string }>(
    `SELECT id FROM "newsArticles" WHERE id = $1 LIMIT 1`,
    [article.id],
  );
  if (existing.length > 0) {
    throw new Error('A news article with this ID already exists.');
  }

  const now = new Date();
  try {
    await insertNewsRow(article, now, now);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new Error('A news article with this ID already exists.');
    }
    throw error;
  }

  return article;
}

export async function updateNewsArticle(
  id: string,
  input: Partial<NewsArticle>,
): Promise<NewsArticle | null> {
  const existingRows = await query<NewsRow>(
    `SELECT _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"
     FROM "newsArticles"
     WHERE id = $1
     LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) return null;

  const merged = normalizeNewsArticle({ ...toNewsArticle(existingRows[0]), ...input, id });
  if (!merged.title || !merged.excerpt || !merged.image || !merged.author) {
    throw new Error('Title, excerpt, image, and author are required.');
  }

  await query(
    `UPDATE "newsArticles"
     SET title = $2,
         excerpt = $3,
         image = $4,
         date = $5,
         author = $6,
         category = $7,
         content = $8::jsonb,
         published = $9,
         "updatedAt" = $10
     WHERE id = $1`,
    [
      id,
      merged.title,
      merged.excerpt,
      merged.image,
      merged.date,
      merged.author,
      merged.category,
      JSON.stringify(merged.content),
      merged.published,
      new Date(),
    ],
  );
  return merged;
}

export async function setNewsPublished(id: string, published: boolean): Promise<NewsArticle | null> {
  const existing = await findNewsById(id);
  if (!existing) return null;
  return updateNewsArticle(id, { ...existing, published });
}

export async function deleteNewsById(id: string): Promise<NewsArticle | null> {
  const rows = await query<NewsRow>(
    `DELETE FROM "newsArticles"
     WHERE id = $1
     RETURNING _id, id, title, excerpt, image, date, author, category, content, published, "createdAt", "updatedAt"`,
    [id],
  );
  return rows[0] ? toNewsArticle(rows[0]) : null;
}
