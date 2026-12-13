"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const links = [
  { href: "/routes", label: "Routes" },
  { href: "/cities", label: "Cities" },
  { href: "/rates", label: "Tariff" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const mobileLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Navbar() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Close drawer on route change (safety).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border bg-white/95 transition-shadow duration-300 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur-md",
        scrolled && "shadow-[0_10px_30px_-24px_rgba(23,23,23,0.45)]"
      )}
    >
      <div className="page-shell flex h-16 items-center justify-between gap-3 md:h-[4.5rem]">
        <motion.a
          href="/"
          aria-label="Empire Drop Taxi — home"
          className="shrink-0"
          whileHover={reduce ? undefined : { scale: 1.02 }}
          whileTap={reduce ? undefined : { scale: 0.98 }}
        >
          <Logo preload />
        </motion.a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {links.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <motion.a
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative px-3.5 py-2 text-[0.82rem] font-semibold tracking-[-0.01em] transition-colors",
                  active
                    ? "text-foreground after:absolute after:inset-x-3.5 after:-bottom-[1.32rem] after:h-[2px] after:bg-brand"
                    : "text-muted-foreground hover:text-foreground"
                )}
                whileHover={reduce ? undefined : { y: -1 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
              >
                {link.label}
              </motion.a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 md:gap-3">
          {site.phoneDisplay && (
            <a
              href={site.phoneHref}
              className="hidden items-center gap-2 border-r border-border pr-4 text-[0.82rem] font-semibold text-muted-foreground transition-colors hover:text-foreground xl:inline-flex"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {site.phoneDisplay}
            </a>
          )}

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              className="fixed inset-0 z-[60] bg-black/35 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0.01 : 0.2 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(20rem,88vw)] flex-col border-l border-border bg-white shadow-2xl lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={reduce ? { duration: 0.01 } : { type: "tween", duration: 0.28, ease: EASE }}
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5 md:h-[4.5rem]">
                <span className="text-sm font-semibold tracking-[-0.01em] text-foreground">Menu</span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="flex flex-1 flex-col px-4 py-5 bg-[#ffff]" aria-label="Mobile navigation links">
                {mobileLinks.map((link) => {
                  const active =
                    pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-3 text-[0.95rem] font-semibold tracking-[-0.01em] transition-colors",
                        active
                          ? "bg-brand/15 text-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
