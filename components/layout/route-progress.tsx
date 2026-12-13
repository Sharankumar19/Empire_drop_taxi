"use client";

import { usePathname } from "next/navigation";

/**
 * A slim brand-coloured progress line that restarts on every client-side
 * route change. Purely decorative: assistive tech ignores it.
 */
export function RouteProgress() {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      aria-hidden="true"
      className="route-progress"
    />
  );
}
