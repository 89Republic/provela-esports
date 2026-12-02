import Image from 'next/image';
import Link from 'next/link';
import { monoLabelClass } from '@/components/blocks/styles';
import { cn } from '@/lib/utils';

/** Placeholder photos (e.g. /placeholder-user.jpg) get a monogram instead. */
function hasArt(image: string) {
  return Boolean(image.trim()) && !/placeholder/i.test(image);
}

/** "PVL Rune" → "RUNE", "Provela Shokunin" → "SHOKUNIN" */
function monogramText(title: string) {
  const words = title.trim().split(/\s+/);
  return (words[words.length - 1] || title).toUpperCase();
}

function Art({ image, title, sizes }: { image: string; title: string; sizes: string }) {
  if (!hasArt(image)) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(149deg,var(--provela-deep)_13%,var(--abyss-navy)_87%)]">
        <span aria-hidden className="select-none font-gaming text-3xl font-bold uppercase tracking-tight text-cold/90">
          {monogramText(title)}
        </span>
      </div>
    );
  }
  return (
    <Image
      src={encodeURI(image)}
      alt=""
      fill
      sizes={sizes}
      className="object-cover object-top transition-transform duration-500 fine:group-hover:scale-[1.04] motion-reduce:transition-none"
    />
  );
}

/**
 * Key-art tile with an honour line. `landscape` (teams) lays the text over the art;
 * `poster` (creators) is a 4:5 portrait with the caption underneath and an optional
 * badge such as LIVE. The art is decorative: the title is the link's name.
 */
export function ImageTile({
  href,
  image,
  eyebrow,
  title,
  honour,
  badge,
  shape = 'landscape',
  className,
}: {
  href: string;
  image: string;
  eyebrow?: string;
  title: string;
  honour?: string;
  badge?: 'live';
  shape?: 'landscape' | 'poster';
  className?: string;
}) {
  if (shape === 'poster') {
    return (
      <Link href={href} className={cn('group block', className)}>
        <div className="relative aspect-4/5 overflow-hidden border border-cold/10 bg-abyss">
          <Art image={image} title={title} sizes="(min-width: 1024px) 220px, (min-width: 768px) 25vw, 45vw" />
          {badge === 'live' && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-sm bg-signal px-1.5 py-0.5 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white">
              <span aria-hidden className="live-dot size-1.5 rounded-full bg-white" />
              Live
            </span>
          )}
        </div>
        <p className="mt-2 truncate text-sm font-semibold text-cold transition-colors group-hover:text-provela">{title}</p>
        {eyebrow && <p className="truncate text-xs text-steel">{eyebrow}</p>}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        'group relative block aspect-16/10 overflow-hidden border border-cold/10 bg-abyss transition-colors hover:border-provela/50',
        className,
      )}
    >
      <Art image={image} title={title} sizes="(min-width: 1024px) 400px, (min-width: 768px) 33vw, 80vw" />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-void via-void/55 to-void/5" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        {eyebrow && <p className={cn(monoLabelClass, 'text-[0.625rem] text-cold/75')}>{eyebrow}</p>}
        <p className="mt-1 font-gaming text-xl font-bold uppercase leading-tight tracking-tight text-cold">{title}</p>
        {honour && <p className="mt-1 truncate text-xs text-body-copy">{honour}</p>}
      </div>
    </Link>
  );
}
