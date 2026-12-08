import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { getPlatformLabel } from '@/components/social-icon';
import { CLUB_LINKS, EXPLORE_LINKS, LEGAL_LINKS, visible } from '@/components/site/nav-config';
import { listBrandSocials } from '@/lib/brand-socials';
import { BRAND_SOCIALS } from '@/lib/constants';

const linkClass = 'inline-flex min-h-11 items-center text-sm text-body-copy transition-colors hover:text-cold md:min-h-0';

export async function Footer() {
  const socials = await listBrandSocials().catch(() => BRAND_SOCIALS);
  const links = [...visible(EXPLORE_LINKS), ...visible(CLUB_LINKS)];

  return (
    // Bottom padding clears the phone bottom bar (h-16 plus the safe area).
    <footer className="border-t border-cold/10 bg-section-f pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
          <Link href="/" aria-label="Provela Esports home" className="hidden shrink-0 md:flex">
            <BrandLogo compact imgClassName="h-4 w-auto object-contain" />
          </Link>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-3 gap-x-6 md:flex md:flex-wrap md:gap-x-7 md:gap-y-3">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-cold/10 pt-5 text-xs text-steel md:mt-8 md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Provela Esports
            {LEGAL_LINKS.map((item) => (
              <span key={item.href}>
                {' · '}
                <Link href={item.href} className="transition-colors hover:text-cold">
                  {item.label}
                </Link>
              </span>
            ))}
          </p>
          {socials.length > 0 && (
            <p>
              {socials.map((social, index) => (
                <span key={`${social.platform}-${social.url}`}>
                  {index > 0 && ' · '}
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-cold"
                  >
                    {getPlatformLabel(social.platform)}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
