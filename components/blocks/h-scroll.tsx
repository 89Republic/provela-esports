import { Children, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A card row that scrolls sideways on phones, with the next card peeking in, and
 * becomes a grid from 768px (`gridClassName`, e.g. "md:grid-cols-3").
 * The row is focusable so keyboard users can scroll it with the arrow keys.
 */
export function HScroll({
  children,
  label,
  gridClassName = 'md:grid-cols-3',
  itemClassName = 'basis-[78%]',
  className,
}: {
  children: ReactNode;
  /** Names the scroll region for screen readers, e.g. "Latest results". */
  label: string;
  gridClassName?: string;
  /** Card width on phones. */
  itemClassName?: string;
  className?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 outline-none focus-visible:ring-1 focus-visible:ring-provela sm:-mx-6 sm:scroll-px-6 sm:px-6',
        'md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0',
        gridClassName,
        className,
      )}
    >
      {Children.map(children, (child) => (
        <div className={cn('shrink-0 snap-start md:basis-auto', itemClassName)}>{child}</div>
      ))}
    </div>
  );
}
