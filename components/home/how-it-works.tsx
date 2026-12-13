import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const steps = [
  {
    number: "01",
    title: "Choose Your Trip",
    description:
      "Enter your pickup, drop, date, and time. Compare available vehicles and see a clear fare estimate for your route.",
    image: "/images/editorial/road.jpg",
    alt: "Open road representing trip planning for an outstation taxi booking",
  },
  {
    number: "02",
    title: "Confirm Your Booking",
    description:
      "Share your details and confirm the booking on WhatsApp. No advance payment is required to reserve your cab.",
    image: "/images/editorial/drive.jpg",
    alt: "Comfortable car journey representing confirmed taxi booking",
  },
  {
    number: "03",
    title: "Enjoy Your Journey",
    description:
      "Meet your verified driver, travel comfortably to your destination, and pay the driver after the trip.",
    image: "/images/editorial/roadtrip.jpg",
    alt: "Scenic road trip representing a comfortable taxi journey",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="bg-white py-16 md:py-24"
    >
      <div className="page-shell">
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-muted-foreground">How it works</span>
                <span className="h-px w-10 bg-brand" aria-hidden="true" />
              </div>
              <h2
                id="how-it-works-heading"
                className="mt-4 font-heading text-[clamp(1.9rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground"
              >
                Book your cab in three simple steps
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground md:text-[0.96rem]">
                A clear booking process from fare estimate to pickup, so you know what to expect before you travel.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="relative mt-10">
          {/* Desktop progression indicator */}
          <div className="mb-8 hidden items-center md:flex" aria-hidden="true">
            {steps.map((step, index) => (
              <div key={step.number} className="flex flex-1 items-center last:flex-none">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D88A] bg-[#FFF9DB] text-xs font-bold text-[#7a5f00]">
                    {step.number}
                  </span>
                  <span className="hidden text-xs font-semibold tracking-[0.02em] text-muted-foreground lg:inline">{step.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className="mx-4 flex flex-1 items-center gap-2">
                    <span className="h-px flex-1 bg-[#E6D9A8]" />
                    <ArrowRight className="size-3.5 text-[#C9AE3A]" />
                    <span className="h-px flex-1 bg-[#E6D9A8]" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <ol className="grid gap-6 md:grid-cols-3 md:gap-6 lg:gap-8">
            {steps.map((step, index) => (
              <li key={step.number} className="min-w-0">
                <Reveal>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-[#FCFCFA] shadow-[0_8px_24px_-18px_rgba(47,52,55,0.24)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(47,52,55,0.32)]">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E9ECEF]">
                      <Image
                        src={step.image}
                        alt={step.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 33vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2F3437]/20 via-transparent to-transparent" aria-hidden="true" />
                      <div className="absolute left-4 top-4 inline-flex h-10 min-w-10 items-center justify-center rounded-full bg-white px-3 text-sm font-bold tracking-[0.02em] text-foreground shadow-sm">
                        <span className="text-[#9a7600]">{step.number}</span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-7 items-center rounded-full bg-[#FFF6D6] px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#7a5f00]">
                          Step {step.number}
                        </span>
                      </div>

                      <h3 className="mt-4 font-heading text-[1.45rem] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {step.description}
                      </p>

                      <div className="mt-5 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <span className="h-px w-5 bg-brand" aria-hidden="true" />
                        <span>{index === 0 ? "Plan & compare" : index === 1 ? "Confirm on WhatsApp" : "Travel with confidence"}</span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-[#F7F7F5] p-6 sm:flex-row sm:items-center md:p-8">
            <div>
              <p className="font-heading text-xl font-semibold tracking-[-0.03em] text-foreground md:text-2xl">
                Ready to see your fare?
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                It takes about a minute. No account or advance payment needed.
              </p>
            </div>
            <Link
              href="/booking"
              className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-[#2F3437] transition-colors hover:bg-[#f5b800] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              Start a booking
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
