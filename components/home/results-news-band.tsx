import Link from 'next/link';
import { Container } from '@/components/layout';
import { HScroll } from '@/components/blocks/h-scroll';
import { MatchPlate, type MatchView } from '@/components/blocks/match-plate';
import { SectionTitle } from '@/components/blocks/section-title';
import { monoLabelClass } from '@/components/blocks/styles';
import { isReady } from '@/components/site/nav-config';
import type { NewsArticle } from '@/lib/types';
import { formatShortDate } from '@/lib/utils';

function FieldReport({ article }: { article: NewsArticle }) {
  return (
    <li className="border-t border-cold/10 first:border-t-0 md:first:border-t lg:first:border-t-0">
      <Link href={`/news/${article.id}`} className="group block py-3">
        <p className={monoLabelClass}>
          {article.category}
          {formatShortDate(article.date) && ` · ${formatShortDate(article.date)}`}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-cold transition-colors group-hover:text-provela">
          {article.title}
        </p>
      </Link>
    </li>
  );
}

/**
 * Latest results and Field reports in one band: two results (wins first, with
 * scores) beside the three latest articles. Either half drops out when empty.
 */
export function ResultsNewsBand({ results, articles }: { results: MatchView[]; articles: NewsArticle[] }) {
  const reports = [...articles]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);
  if (results.length === 0 && reports.length === 0) return null;

  return (
    <section className="bg-void py-12 md:py-16">
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
        {results.length > 0 && (
          <div>
            <SectionTitle
              title="Latest results"
              href={isReady('/matches') ? '/matches' : undefined}
              linkLabel="All results"
            />
            <HScroll label="Latest results" gridClassName="md:grid-cols-2" itemClassName="basis-[85%]">
              {results.slice(0, 2).map((match) => (
                <MatchPlate key={match.id} match={match} className="h-full" />
              ))}
            </HScroll>
          </div>
        )}

        {reports.length > 0 && (
          <div className={results.length === 0 ? 'lg:col-span-2' : undefined}>
            <SectionTitle title="Field reports" href="/news" linkLabel="All news" />
            <ul className="md:grid md:grid-cols-3 md:gap-x-6 lg:block">
              {reports.map((article) => (
                <FieldReport key={article.id} article={article} />
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
