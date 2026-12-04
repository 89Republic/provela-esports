import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { boxClass, outlineButtonClass } from '@/components/blocks/styles';
import { cn } from '@/lib/utils';

/**
 * Centred empty state: icon, one-line title, a sentence on what will appear and when,
 * and an optional way out ("Show all teams"). `compact` is the inline card used for
 * "No teams yet" / "Bracket not drawn yet".
 */
export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  compact = false,
  className,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
  action?: { label: string; href: string };
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <div className={cn(boxClass, 'flex items-start gap-3 p-4', className)}>
        <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-steel" strokeWidth={1.5} />
        <div>
          <p className="text-sm font-semibold text-cold">{title}</p>
          {body && <p className="mt-1 text-sm text-body-copy">{body}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center px-6 py-14 text-center', className)}>
      <Icon aria-hidden className="size-8 text-steel" strokeWidth={1.5} />
      <p className="mt-4 text-base font-semibold text-cold">{title}</p>
      {body && <p className="mt-2 max-w-xs text-sm text-body-copy">{body}</p>}
      {action && (
        <Link href={action.href} className={cn(outlineButtonClass, 'mt-5')}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
