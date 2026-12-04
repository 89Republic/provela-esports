import { monoLabelClass } from '@/components/blocks/styles';
import { BRAND_LOGO } from '@/lib/constants';
import { cn } from '@/lib/utils';

/** The brand logo and placeholder images stand in for "no photo yet". */
function isRealPhoto(photo?: string): photo is string {
  return Boolean(photo?.trim()) && photo !== BRAND_LOGO && !/placeholder|LOGOS-03/i.test(photo ?? '');
}

/**
 * A squad member or staff tile: photo or initials, then the main line, an optional
 * second line and the role. A compact row on phones, a vertical tile from 768px.
 */
export function PersonTile({
  title,
  subtitle,
  role,
  photo,
  initials,
}: {
  title: string;
  subtitle?: string;
  role?: string;
  photo?: string;
  initials: string;
}) {
  return (
    <li className="flex items-center gap-3 border border-cold/10 bg-abyss/60 p-2 md:block md:p-0">
      <div
        className={cn(
          'relative flex size-10 shrink-0 items-center justify-center overflow-hidden bg-provela-deep md:h-24 md:w-full',
        )}
      >
        {isRealPhoto(photo) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={encodeURI(photo)} alt="" className="absolute inset-0 size-full object-cover object-top" />
        ) : (
          <span aria-hidden className="font-gaming text-sm font-bold uppercase tracking-wide text-cold md:text-xl">
            {initials}
          </span>
        )}
      </div>
      <div className="min-w-0 md:p-3">
        <p className="truncate text-sm font-semibold text-cold">{title}</p>
        {subtitle && <p className="truncate text-xs text-body-copy">{subtitle}</p>}
        {role && <p className={cn(monoLabelClass, 'mt-0.5 truncate text-[0.625rem]')}>{role}</p>}
      </div>
    </li>
  );
}
