"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home, IndianRupee, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/routes", label: "Routes", icon: MapPin },
  { href: "/booking", label: "Book", icon: CalendarDays },
  { href: "/rates", label: "Tariff", icon: IndianRupee },
  { href: site.phoneHref, label: "Call", icon: Phone },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 left-0 right-0 z-40 border-t border-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden overflow-x-hidden"
      aria-label="Mobile navigation"
    >
      <div className="max-w-full w-full grid grid-cols-5 gap-2">
        {items.map((item) => {
          const isCall = item.href.startsWith("tel:");
          const active =
            !isCall &&
            (pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href)));
          const Icon = item.icon;
          const isBook = item.href === "/booking";

          const content = (
            <>
              <span
                className={cn(
                  "flex size-8 items-center justify-center transition-colors",
                  isBook && "bg-brand text-brand-foreground",
                  !isBook && active && "text-foreground",
                  !isBook && !active && "text-muted-foreground"
                )}
              >
                <Icon className="size-[1.15rem]" aria-hidden="true" />
              </span>
              <span
                className={cn(
                  "mt-0.5 text-[0.61rem] font-semibold tracking-[0.02em]",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
            </>
          );

          if (isCall) {
            return (
              <a
                key={item.label}
                href={item.href}
                className="flex min-h-14 flex-col items-center justify-center py-2"
                aria-label={`Call Empire Drop Taxi${
                  site.phoneDisplay ? ` on ${site.phoneDisplay}` : ""
                }`}
              >
                {content}
              </a>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-14 flex-col items-center justify-center py-2"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
