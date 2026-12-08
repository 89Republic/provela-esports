import Image from 'next/image';
import Link from 'next/link';
import { hasArt, LiveBadge } from '@/components/home/parts';
import { focusRingClass, hairlineClass, itemTitleClass, metaClass, rowHoverClass } from '@/components/home/styles';
import { getPlatformLabel, SocialIcon } from '@/components/social-icon';
import { tagInitials } from '@/components/teams/team-display';
import type { Streamer } from '@/lib/types';
import { cn, formatCount } from '@/lib/utils';

/**
 * One creator on the Creators page: a 4:5 portrait at full brightness, anchored to the top
 * of the photo so the face is in frame, with the caption under it, not over it.
 *
 * The card is a column that fills its grid row, and its last line (platform and
 * followers) is pushed to the bottom. So that line sits at the same height on every card
 * in a row, however long each bio is.
 */
export function CreatorCard({ creator }: { creator: Streamer }) {
  const live = creator.status === 'live';
  return (
    <li className="flex min-w-0">
      <Link href={`/streamers/${creator.id}`} className={cn('group flex w-full min-w-0 flex-col', focusRingClass)}>
        <span className="relative block aspect-4/5 overflow-hidden bg-abyss">
          {hasArt(creator.avatar) ? (
            <Image
              src={encodeURI(creator.avatar)}
              alt=""
              fill
              sizes="(min-width: 64rem) 18rem, (min-width: 48rem) 33vw, 50vw"
              className="object-cover object-top transition-transform duration-500 fine:group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          ) : (
            // No photo yet: the creator's initials on the site's placeholder shade.
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(149deg,var(--provela-deep)_13%,var(--abyss-navy)_87%)] font-gaming text-4xl font-bold text-cold/90"
            >
              {tagInitials(creator.name)}
            </span>
          )}
          {/* Only a creator who is live gets a badge; the section heading covers the rest. */}
          {live && <LiveBadge pulse className="absolute left-2 top-2" />}
        </span>

        <span className="flex flex-1 flex-col pt-3">
          <span className={cn(itemTitleClass, rowHoverClass, 'block')}>{creator.name}</span>
          {creator.game && <span className={cn(metaClass, 'mt-0.5 block')}>{creator.game}</span>}
          {creator.bio && (
            <span className="mt-2 line-clamp-3 font-sans text-sm leading-5 text-body-copy">{creator.bio}</span>
          )}

          <span className="mt-auto block pt-3">
            <span className={cn('flex items-center justify-between gap-3 border-t pt-3', hairlineClass)}>
              <span className={cn(metaClass, 'flex min-w-0 items-center gap-1.5 text-body-copy')}>
                <SocialIcon platform={creator.platform} className="size-4 shrink-0" />
                <span className="truncate">{getPlatformLabel(creator.platform)}</span>
              </span>
              {/* A count of 0 means "not recorded", so it is left out rather than shown. */}
              {creator.followers > 0 && (
                <span className={cn(metaClass, 'shrink-0')}>
                  <span className="font-medium tabular-nums text-cold">{formatCount(creator.followers)}</span> followers
                </span>
              )}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

/** The grid the cards sit in: two across on a phone, three on a tablet, four on desktop. */
export function CreatorGrid({ children }: { children: React.ReactNode }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-y-10">
      {children}
    </ul>
  );
}
