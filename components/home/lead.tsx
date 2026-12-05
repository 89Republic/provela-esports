import Image from 'next/image';
import Link from 'next/link';
import { controlOutlineButtonClass } from '@/components/controls/styles';
import { Entrance, SettleIn } from '@/components/home/entrance';
import { bodyClass, outlineButtonFxClass } from '@/components/home/styles';
import { cn } from '@/lib/utils';

const LEAD_ART = '/images/hero.png';

/**
 * A soft dark ellipse behind the words, so they read over the busy middle of the art while
 * the art stays visible around them. It is 1.5 times the group's width and twice its
 * height: 72% of the page colour across its middle, 60% at three quarters of the way out,
 * nothing at its edge.
 *
 * These are the lightest values at which every pixel behind the headline (3:1) and the
 * supporting line (4.5:1) passes contrast, measured on the art at each layout: beside the
 * rail, beside FCX, full width, tablet and phone. The art has near-white neon in it, so a
 * lighter scrim leaves specks behind the letters. The button carries its own dark fill
 * (see below); without that the whole middle would have to be 84% dark.
 */
const SCRIM =
  'radial-gradient(closest-side, color-mix(in oklab, var(--background) 72%, transparent) 0%, color-mix(in oklab, var(--background) 72%, transparent) 45%, color-mix(in oklab, var(--background) 60%, transparent) 75%, transparent 100%)';

/**
 * The lead image with the club's line over it. The group is one moment, so it is centred
 * across the image and sits just above its middle (46% down), where the eye expects the
 * centre. `wide` is the image alone across the page, with the headline a size up.
 */
export function Lead({ wide = false, className }: { wide?: boolean; className?: string }) {
  return (
    <section
      aria-labelledby="home-title"
      className={cn(
        '@container relative isolate grid min-h-[19.25rem] place-items-center overflow-hidden px-4 pb-11 pt-5 md:min-h-[30.1875rem] md:pb-[3.6875rem]',
        className,
      )}
    >
      <SettleIn className="absolute inset-0 -z-10">
        <Image src={LEAD_ART} alt="" fill priority sizes="(min-width: 80rem) 76rem, 100vw" className="object-cover" />
      </SettleIn>

      <div className="relative flex flex-col items-center text-center">
        <span
          aria-hidden
          data-scrim=""
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[200%] w-[150%] -translate-x-1/2 -translate-y-1/2"
          style={{ backgroundImage: SCRIM }}
        />
        <Entrance delay={0.05}>
          <h1
            id="home-title"
            className={cn(
              'font-gaming text-4xl font-bold uppercase leading-[2.375rem] tracking-[-0.025em] text-cold md:whitespace-nowrap',
              wide
                ? 'md:text-[clamp(2.25rem,8.25cqw,4.5rem)] md:leading-[1.0556]'
                : 'md:text-[clamp(2.25rem,8.25cqw,4rem)] md:leading-[1.0625]',
            )}
          >
            Are you <br className="md:hidden" />
            competitive?
          </h1>
        </Entrance>
        <Entrance delay={0.14} className="mt-3.5">
          <p className={cn(bodyClass, 'max-w-[19.25rem] text-body-copy md:max-w-[26.875rem]')}>
            Elite tournaments, creator-led broadcasts, and competitive divisions across EA FC, CODM, eFootball, and
            beyond.
          </p>
        </Entrance>
        <Entrance delay={0.23} className="mt-8 md:mt-10">
          {/* The dark fill keeps the label readable wherever the art behind it is bright. */}
          <Link
            href="/divisions"
            className={cn(
              controlOutlineButtonClass,
              outlineButtonFxClass,
              'h-12.5 bg-background/70 px-7 hover:bg-background/70',
            )}
          >
            Meet the teams
          </Link>
        </Entrance>
      </div>
    </section>
  );
}
