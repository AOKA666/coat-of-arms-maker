"use client";

// The site's chrome: the bar at the top of every page and the footer under
// every page. The platform paints nothing here — this file is the site's own
// voice, so every word comes from lib/ui-strings.ts and every link from
// lib/site-config.json (nav in the header, footer groups in the footer).
//
// The rendered page keeps the chrome contract: a styled bar, the brand mark
// from config.brandLogo, config.nav links with aria-current, the footer
// groups, and a short single row on a phone.

import { usePathname } from "next/navigation";
import { SiteEvents } from "@/components/SiteEvents";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

interface ChromeLink {
  label: string;
  href: string;
}

export interface ChromeConfig {
  brandName: string;
  brandLogo?: string | null;
  language: string;
  nav: ChromeLink[];
  footerGroups?: { title: string; links: ChromeLink[] }[];
  footerNote?: string | null;
}

export interface SiteChromeProps {
  config: ChromeConfig;
  strings: UiStrings;
  /** Optional explicit active route (a page may pass it); usePathname wins when known. */
  current?: string;
  currentPath?: string;
}

export function SiteHeader({ config, strings, current, currentPath }: SiteChromeProps) {
  const pathname = usePathname();
  const active = pathname ?? current ?? currentPath ?? "/";
  // The nav entry that only names the site itself (href "/", label = brand
  // name) is the brand link: it carries the aria-current instead of printing
  // the wordmark twice.
  const links = config.nav.filter((l) => !(l.href === "/" && l.label === config.brandName));
  const chromeLinks = [
    ...links,
    ...(links.some((l) => l.href === "/faq/") ? [] : [{ label: "FAQ", href: "/faq/" }]),
    ...(links.some((l) => l.href === "/about/") ? [] : [{ label: "About", href: "/about/" }]),
  ];
  return (
    <header className="site-header">
      <a className="ss-skip-link" href="#main">{strings.skipToContent}</a>
      <a className="brand" href="/" aria-current={active === "/" ? "page" : undefined}>
        {config.brandLogo ? (
          <img src={config.brandLogo} alt="" width={40} height={40} />
        ) : null}
        <span className="brand-name">{config.brandName}</span>
      </a>
      <nav className="site-nav" aria-label={strings.navLabel}>
        {chromeLinks.map((l) => (
          <a key={l.href} href={l.href} aria-current={l.href === active ? "page" : undefined}>
            {l.label}
          </a>
        ))}
        <a href="/contact/" aria-current={active === "/contact/" ? "page" : undefined}>
          {strings.navContact}
        </a>
      </nav>
      <SiteEvents />
    </header>
  );
}

export function SiteFooter({ config, strings }: SiteChromeProps) {
  const footerLinks = (config.footerGroups ?? []).flatMap((group) => group.links);
  const chromeFooterGroups = [
    ...(config.footerGroups ?? []),
    ...(["/faq/", "/about/"].filter((href) => !footerLinks.some((l) => l.href === href)).length
      ? [{
          title: "Explore",
          links: ["/faq/", "/about/"].filter((href) => !footerLinks.some((l) => l.href === href)).map((href) => ({
            label: href === "/faq/" ? "FAQ" : "About",
            href,
          })),
        }]
      : []),
  ];
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-groups">
          {chromeFooterGroups.map((group) => (
            <div className="footer-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
        <div className="footer-legal">
          <span>{formatMessage(strings.footerRights, { year: new Date().getFullYear() })}</span>
          <span>{strings.footerCredit}</span>
        </div>
      </div>
    </footer>
  );
}
