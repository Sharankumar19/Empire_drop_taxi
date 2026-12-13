"use client";

import { Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";

const WHATSAPP_MESSAGE = "Hello Empire Drop Taxi, I would like to enquire about taxi booking.";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      focusable="false"
    >
      <path d="M20.52 3.48A11.8 11.8 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.64-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function FloatingButtons() {
  const waHref = whatsappLink(WHATSAPP_MESSAGE);

  return (
    <>
      {/* Desktop floating actions */}
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 md:flex">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Empire Drop Taxi on WhatsApp"
          title="Chat on WhatsApp"
          className="group flex items-center gap-0 overflow-hidden rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-14px_rgba(37,211,102,0.85)] transition-all hover:gap-2 hover:pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
        >
          <span className="flex size-14 items-center justify-center">
            <WhatsAppIcon className="size-7" />
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap pr-0 text-sm font-semibold transition-all duration-300 group-hover:max-w-40 group-hover:pr-4">
            WhatsApp
          </span>
        </a>

        {site.phoneDisplay && (
          <a
            href={site.phoneHref}
            aria-label={`Call Empire Drop Taxi on ${site.phoneDisplay}`}
            title={`Call ${site.phoneDisplay}`}
            className="group flex items-center gap-0 overflow-hidden rounded-full bg-[#3D4348] text-white shadow-[0_12px_30px_-14px_rgba(61,67,72,0.55)] transition-all hover:gap-2 hover:pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D4348] focus-visible:ring-offset-2"
          >
            <span className="flex size-14 items-center justify-center">
              <Phone className="size-5" aria-hidden="true" />
            </span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap pr-0 text-sm font-semibold transition-all duration-300 group-hover:max-w-44 group-hover:pr-4">
              {site.phoneDisplay}
            </span>
          </a>
        )}
      </div>

      {/* Mobile floating WhatsApp (above bottom nav) */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Empire Drop Taxi on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_28px_-10px_rgba(37,211,102,0.9)] transition-transform hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 md:hidden"
      >
        <WhatsAppIcon className="size-7" />
        <span className="sr-only">WhatsApp</span>
      </a>
    </>
  );
}
