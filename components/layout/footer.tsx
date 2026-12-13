import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { serviceLocations } from "@/lib/locations";
import { site, whatsappLink } from "@/lib/site";

const explore = [
  { href: "/routes", label: "All routes" },
  { href: "/cities", label: "Cities we serve" },
  { href: "/rates", label: "Tariff & inclusions" },
  { href: "/blog", label: "Travel notes" },
];

const services = [
  { href: "/booking?trip=oneway", label: "One-way drop" },
  { href: "/booking?trip=roundtrip", label: "Round trip" },
  { href: "/booking?trip=airport", label: "Airport transfer" },
  { href: "/booking?trip=local", label: "Local rental" },
];

const company = [
  { href: "/about", label: "About Empire" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
  { href: "/cancellation-policy", label: "Cancellation policy" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border bg-[#F7F7F5] text-foreground">
      <div className="h-[3px] w-full bg-brand" aria-hidden="true" />

      <div className="page-shell py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.8fr_0.8fr_0.8fr] lg:gap-10">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex transition-opacity hover:opacity-80"
              aria-label="Empire Drop Taxi — home"
            >
              <Logo />
            </Link>

            <p className="mt-6 text-[0.95rem] leading-7 text-muted-foreground">
              One-way outstation taxis for the road ahead. Transparent fares,
              verified drivers, and payment only after you arrive.
            </p>

            <div className="mt-7 space-y-3 text-sm">
              {site.phoneDisplay && (
                <a
                  href={site.phoneHref}
                  className="flex items-center gap-3 text-foreground/80 transition-colors hover:text-foreground"
                >
                  <Phone className="size-4 shrink-0 text-brand" aria-hidden="true" />
                  {site.phoneDisplay}
                </a>
              )}
              <a
                href={whatsappLink(
                  "Hello Empire Drop Taxi, I would like to enquire about a cab booking."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-foreground/80 transition-colors hover:text-foreground"
              >
                <MessageCircle className="size-4 shrink-0 text-brand" aria-hidden="true" />
                WhatsApp our travel desk
              </a>
              <a
                href={`mailto:${site.email}`}
                className="flex items-center gap-3 text-foreground/80 transition-colors hover:text-foreground"
              >
                <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                {site.email}
              </a>
            </div>
          </div>

          <FooterColumn title="Explore" links={explore} />
          <FooterColumn title="Services" links={services} />
          <FooterColumn title="Company" links={company} />
        </div>

        <div className="mt-12 border-t border-border pt-6">
          <h2 className="text-[0.63rem] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Taxi service in
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-muted-foreground">
            {serviceLocations.map((location) => (
              <li key={location.slug}>
                <Link
                  href={`/taxi-service-in-${location.slug}`}
                  className="transition-colors hover:text-foreground"
                >
                  {location.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p className="font-heading text-sm font-semibold text-foreground/75">
            One way. One fair price.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-[0.63rem] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h2>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1.5 text-sm text-foreground/80 transition-colors hover:text-foreground"
            >
              {link.label}
              <ArrowUpRight
                className="size-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
