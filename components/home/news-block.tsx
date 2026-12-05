import Image from 'next/image';
import Link from 'next/link';
import { SectionHeading } from '@/components/home/parts';
import {
  bodyClass,
  focusRingClass,
  hairlineClass,
  metaClass,
  rowHoverClass,
  rowUnderlineClass,
} from '@/components/home/styles';
import type { NewsItemView } from '@/components/home/view';
import { cn } from '@/lib/utils';

/** Heading/Item 20/26 for the lead story's headline, once the column is wide. */
const LEAD_TITLE_WIDE = 'lg:text-xl lg:font-semibold lg:leading-6.5';

/** A headline with its category and date under it. */
function HeadlineRow({ item }: { item: NewsItemView }) {
  return (
    <li className={cn('border-b', hairlineClass, rowUnderlineClass)}>
      <Link href={item.href} className={cn('group block py-[0.8125rem] lg:py-[0.9375rem]', focusRingClass)}>
        <span className={cn(bodyClass, rowHoverClass, 'block text-cold')}>{item.title}</span>
        <span className={cn(metaClass, 'mt-1 block')}>{item.meta}</span>
      </Link>
    </li>
  );
}

/**
 * A headline in the wide column. There is room, so the row uses it: the headline leads
 * and its category and date sit at the trailing edge. Below the wide layout it is the
 * same stacked row as the narrow column.
 */
function WideRow({ item }: { item: NewsItemView }) {
  return (
    <li className={cn('border-b', hairlineClass, rowUnderlineClass)}>
      <Link
        href={item.href}
        className={cn(
          'group block py-[0.8125rem] lg:flex lg:items-baseline lg:justify-between lg:gap-4 lg:py-[0.9375rem]',
          focusRingClass,
        )}
      >
        <span className={cn(bodyClass, rowHoverClass, 'block min-w-0 text-cold')}>{item.title}</span>
        <span className={cn(metaClass, 'mt-1 block lg:mt-0 lg:shrink-0 lg:text-right')}>{item.meta}</span>
      </Link>
    </li>
  );
}

/** The newest story in the wide column: its picture, its headline a size up, its first line. */
function LeadStory({ item }: { item: NewsItemView }) {
  return (
    <li className={cn('border-b', hairlineClass, rowUnderlineClass)}>
      <Link
        href={item.href}
        className={cn('group block py-[0.8125rem] lg:flex lg:items-center lg:gap-6 lg:pb-5 lg:pt-4', focusRingClass)}
      >
        {item.image && (
          <span className="relative hidden aspect-video w-[17rem] shrink-0 overflow-hidden bg-abyss lg:block">
            <Image
              src={encodeURI(item.image)}
              alt=""
              fill
              sizes="17rem"
              className="object-cover object-[50%_34%] transition-transform duration-500 fine:group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          </span>
        )}
        <span className="block min-w-0">
          <span className={cn(bodyClass, rowHoverClass, 'block text-cold', LEAD_TITLE_WIDE)}>{item.title}</span>
          {item.excerpt && (
            <span className={cn(bodyClass, 'mt-1.5 hidden text-body-copy lg:block')}>{item.excerpt}</span>
          )}
          <span className={cn(metaClass, 'mt-1 block lg:mt-1.5')}>{item.meta}</span>
        </span>
      </Link>
    </li>
  );
}

/**
 * The three latest stories. As one of three columns it is a list of headlines. When it has
 * most of the row to itself (`wide`), the newest story leads with its picture and the rest
 * run as full-width rows, so the width is used instead of left empty.
 */
export function NewsBlock({ items, wide = false }: { items: NewsItemView[]; wide?: boolean }) {
  const [lead, ...rest] = items;
  return (
    <section aria-labelledby="home-news">
      <SectionHeading id="home-news" title="News" href="/news" linkLabel="All news" />
      <ul className="mt-[3px] lg:mt-px">
        {wide ? (
          <>
            <LeadStory item={lead} />
            {rest.map((item) => (
              <WideRow key={item.id} item={item} />
            ))}
          </>
        ) : (
          items.map((item) => <HeadlineRow key={item.id} item={item} />)
        )}
      </ul>
    </section>
  );
}
