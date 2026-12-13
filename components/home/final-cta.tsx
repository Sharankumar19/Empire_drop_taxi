import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";

export function FinalCTA() {
  return (
    <section aria-labelledby="final-cta-heading" className="bg-[#F7F7F5]">
      <div className="page-shell py-16 md:py-24">
        <div className="grid gap-10 overflow-hidden rounded-2xl border border-border bg-white lg:grid-cols-[1fr_0.9fr] lg:gap-0">
          <div className="p-8 md:p-12 lg:p-14">
            <p className="eyebrow flex items-center gap-3 text-muted-foreground">
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              Ready when you are
            </p>

            <h2 id="final-cta-heading" className="display mt-6 text-[clamp(2.2rem,5.5vw,4.2rem)] text-foreground">
              Plan your next
              <br />
              one-way trip.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
              Tell us where you are going and see the fare before you commit.
              Book online, call us, or send a quick WhatsApp message.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/booking"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-brand-foreground transition-colors hover:bg-[#f5b800]"
              >
                Book a drop taxi
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <a
                href={whatsappLink("Hello Empire Drop Taxi, I would like to book a one-way trip.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Message on WhatsApp
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-5 text-[0.72rem] font-semibold text-muted-foreground">
              {site.phoneDisplay && (
                <a href={site.phoneHref} className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {site.phoneDisplay}
                </a>
              )}
              <span>24×7 bookings</span>
              <span>No advance payment</span>
            </div>
          </div>

          <div className="relative min-h-[280px] lg:min-h-full">
            <Image
              src="/images/editorial/road.jpg"
              alt="Open highway for an outstation taxi trip"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2F3437]/20 to-transparent lg:bg-gradient-to-r lg:from-white/10 lg:to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
