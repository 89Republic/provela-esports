import { CreatorsBlock } from '@/components/home/creators-block';
import { Entrance } from '@/components/home/entrance';
import { FcxBlock, UnderWayStrip } from '@/components/home/fcx-block';
import { Lead } from '@/components/home/lead';
import { MatchesRail } from '@/components/home/matches-rail';
import { NewsBlock } from '@/components/home/news-block';
import { PartnersBlock } from '@/components/home/partners-block';
import type { FrontPageView } from '@/components/home/view';
import { Container } from '@/components/layout';
import { DivisionsScene } from '@/components/scenes/divisions-scene';
import { cn } from '@/lib/utils';

type BlockKey = 'slot' | 'fcx' | 'news' | 'creators';

/**
 * On a tablet the blocks under the lead image pair up two to a row. A block with nothing
 * to pair with (the last of an odd number, or one before the full-width strip) takes the
 * whole row, so no row is left half empty.
 */
function tabletFullRows(blocks: BlockKey[], stripAfterFirst: boolean): Set<BlockKey> {
  const full = new Set<BlockKey>();
  let index = 0;
  while (index < blocks.length) {
    const pairBroken = stripAfterFirst && index === 0;
    if (index + 1 >= blocks.length || pairBroken) {
      full.add(blocks[index]);
      index += 1;
    } else {
      index += 2;
    }
  }
  return full;
}

/** The hairline between two columns of the row under the lead image, wide screens only. */
const COLUMN_RULE =
  'lg:relative lg:before:absolute lg:before:inset-y-0 lg:before:-left-[1.5625rem] lg:before:w-px lg:before:bg-cold/10';

/**
 * The front page: the lead image with whatever is most time-bound beside it (a match, an
 * FCX event, or nothing), then news, FCX and creators in one row, the teams, the partners.
 *
 * Wide screens read in the order of the markup. On a phone the same blocks stack with
 * matches and FCX ahead of news, which is why some carry an `order`.
 */
export function FrontPage({ view }: { view: FrontPageView }) {
  const { slot, rail, fcx, underWay, news, creators, divisions, partners } = view;

  const fcxInSlot = slot === 'fcx' && Boolean(fcx);
  const fcxInRow = slot === 'matches' && Boolean(fcx);
  const strip = underWay && !fcx ? underWay : undefined;
  const hasNews = news.length > 0;
  const hasCreators = creators.length > 0;

  const rowTwoCount = Number(hasNews) + Number(fcxInRow) + Number(hasCreators);
  // News with only Creators beside it has most of the row, and lays itself out to use it.
  const newsWide = hasNews && !fcxInRow;
  const rowTwoColumns =
    rowTwoCount === 3
      ? 'lg:grid-cols-3'
      : rowTwoCount === 2
        ? newsWide
          ? 'lg:grid-cols-[minmax(0,1fr)_24rem]'
          : 'lg:grid-cols-2'
        : 'lg:grid-cols-1';

  // Phone and tablet order: the slot's block, FCX, news, creators.
  const stacked: BlockKey[] = [];
  if (slot !== 'none') stacked.push('slot');
  if (fcxInRow) stacked.push('fcx');
  if (hasNews) stacked.push('news');
  if (hasCreators) stacked.push('creators');
  const fullRow = tabletFullRows(stacked, Boolean(strip) && slot !== 'none');
  const span = (key: BlockKey) => (fullRow.has(key) ? 'md:col-span-2' : undefined);

  return (
    <main className="mt-16 pb-8 pt-4 lg:pb-12 lg:pt-8">
      {/* Entrances start hidden and are shown by script. Without scripts, show everything. */}
      <noscript>
        <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <Container>
        <div className="grid grid-cols-1 gap-x-12 md:grid-cols-2 lg:block">
          <div
            className={cn(
              'contents',
              slot === 'none' ? 'lg:block' : 'lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6',
            )}
          >
            <Lead wide={slot === 'none'} className="md:col-span-2 lg:col-span-1" />

            {rail && (
              <Entrance
                from="left"
                openingDelay={0.2}
                amount={0.2}
                className={cn('order-1 pt-7 lg:order-none lg:col-span-1 lg:pt-0', span('slot'))}
              >
                <MatchesRail rail={rail} />
              </Entrance>
            )}
            {fcxInSlot && fcx && (
              <Entrance
                from="left"
                openingDelay={0.2}
                amount={0.2}
                className={cn('order-1 pt-7 lg:order-none lg:col-span-1 lg:pt-0', span('slot'))}
              >
                <FcxBlock event={fcx} underWay={underWay} />
              </Entrance>
            )}
          </div>

          {strip && (
            <Entrance from="none" openingDelay={0.32} className="order-2 pt-6 md:col-span-2 lg:order-none">
              <UnderWayStrip underWay={strip} />
            </Entrance>
          )}

          {rowTwoCount > 0 && (
            <div className={cn('contents lg:mt-10 lg:grid lg:gap-x-[3.0625rem]', rowTwoColumns)}>
              {hasNews && (
                <Entrance
                  openingDelay={0.38}
                  amount={0.2}
                  className={cn('order-3 pt-7 lg:order-none lg:col-span-1 lg:pt-0', span('news'))}
                >
                  <NewsBlock items={news} wide={newsWide} />
                </Entrance>
              )}
              {fcxInRow && fcx && (
                <Entrance
                  openingDelay={0.46}
                  delay={0.08}
                  amount={0.2}
                  className={cn(
                    'order-2 pt-7 lg:order-none lg:col-span-1 lg:pt-0',
                    span('fcx'),
                    hasNews && COLUMN_RULE,
                  )}
                >
                  <FcxBlock event={fcx} underWay={underWay} />
                </Entrance>
              )}
              {hasCreators && (
                <Entrance
                  openingDelay={fcxInRow ? 0.54 : 0.46}
                  delay={fcxInRow ? 0.16 : 0.08}
                  amount={0.2}
                  className={cn(
                    'order-4 pt-7 lg:order-none lg:col-span-1 lg:pt-0',
                    span('creators'),
                    (hasNews || fcxInRow) && COLUMN_RULE,
                  )}
                >
                  <CreatorsBlock creators={creators} />
                </Entrance>
              )}
            </div>
          )}
        </div>
      </Container>

      {/* "Pick Your World", as it was before the homepage rebuild: the wall of division
          tiles that folds into perspective as it scrolls into view. */}
      {divisions.length > 0 && (
        <div className="mt-10 lg:mt-12">
          <DivisionsScene divisions={divisions} />
        </div>
      )}

      {partners.length > 0 && (
        <Container>
          <Entrance from="none" amount={0.4} className="pt-10 lg:pt-12">
            <PartnersBlock partners={partners} />
          </Entrance>
        </Container>
      )}
    </main>
  );
}
