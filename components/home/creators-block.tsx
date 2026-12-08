import Image from 'next/image';
import Link from 'next/link';
import { hasArt, LiveBadge, SectionHeading } from '@/components/home/parts';
import {
  bodyClass,
  focusRingClass,
  hairlineClass,
  metaClass,
  rowHoverClass,
  rowUnderlineClass,
} from '@/components/home/styles';
import type { CreatorView } from '@/components/home/view';
import { tagInitials } from '@/components/teams/team-display';
import { cn } from '@/lib/utils';

function CreatorArt({ creator }: { creator: CreatorView }) {
  return (
    <span className="relative size-14 shrink-0 overflow-hidden bg-abyss">
      {hasArt(creator.image) ? (
        <Image src={encodeURI(creator.image)} alt="" fill sizes="3.5rem" className="object-cover object-top transition-transform duration-500 fine:group-hover:scale-[1.08] motion-reduce:transition-none"
        />
      ) : (
        // No photo yet: the creator's initials on the site's placeholder shade.
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(149deg,var(--provela-deep)_13%,var(--abyss-navy)_87%)] font-gaming text-base font-semibold text-cold/90"
        >
          {tagInitials(creator.name)}
        </span>
      )}
    </span>
  );
}

/**
 * Creators as rows, live ones first. On a wide row the name leads with its Live badge
 * beside it and the game trails; on a phone the game moves under the name and the badge
 * takes the trailing edge.
 */
export function CreatorsBlock({ creators }: { creators: CreatorView[] }) {
  return (
    <section aria-labelledby="home-creators">
      <SectionHeading id="home-creators" title="Creators" href="/streamers" linkLabel="All creators" />
      <ul className="mt-1">
        {creators.map((creator) => (
          <li key={creator.id} className={cn('border-b', hairlineClass, rowUnderlineClass)}>
            <Link href={creator.href} className={cn('group flex items-center gap-3 py-2.5', focusRingClass)}>
              <CreatorArt creator={creator} />
              <span className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={cn(bodyClass, rowHoverClass, 'min-w-0 text-cold')}>{creator.name}</span>
                  {creator.live && <LiveBadge className="hidden lg:inline-flex" />}
                </span>
                <span className={cn(metaClass, 'mt-0.5 block lg:mt-0 lg:shrink-0 lg:text-right')}>{creator.game}</span>
              </span>
              {creator.live && <LiveBadge className="lg:hidden" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
