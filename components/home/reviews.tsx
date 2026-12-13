import { Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import type { ReviewSummary } from "@/lib/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function Stars({ rating }: { rating: number }) {
  const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <div className="flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(
            "size-4",
            index < value ? "fill-brand text-brand" : "fill-transparent text-[#D7DADF]"
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function Reviews({ reviews }: { reviews: ReviewSummary[] }) {
  const usable = reviews.filter(
    (review) => review?.text?.trim() && review?.name?.trim()
  );

  if (!usable.length) return null;

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-[#F7F7F5] py-16 md:py-24"
    >
      <div className="page-shell">
        <Reveal>
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="eyebrow text-muted-foreground">Customer experiences</span>
              <span className="h-px w-10 bg-brand" aria-hidden="true" />
            </div>
            <h2
              id="reviews-heading"
              className="mt-4 font-heading text-[clamp(1.9rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground"
            >
              What Our <span className="underline decoration-[#FEC316] decoration-[0.18em] underline-offset-[0.18em]">Customers</span> Say
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground md:text-[0.96rem]">
              Real experiences from customers who travelled with Empire Drop Taxi.
            </p>
          </div>
        </Reveal>

        <div
          className="no-scrollbar -mx-1 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-2 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
          aria-label="Customer reviews"
        >
          {usable.map((review, index) => (
            <Reveal key={`${review.name}-${review.city}-${index}`} className="min-w-0 w-[86%] shrink-0 snap-start sm:w-[72%] md:w-auto">
              <article className="group flex h-full flex-col rounded-2xl border border-border bg-white p-6 shadow-[0_8px_24px_-18px_rgba(47,52,55,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(47,52,55,0.3)]">
                <div className="flex items-start justify-between gap-4">
                  <Stars rating={review.rating} />
                </div>

                <p className="mt-5 flex-1 text-[0.96rem] leading-7 text-foreground/85">
                  {review.text}
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FFF6D6] font-heading text-sm font-semibold text-[#7a5f00] ring-1 ring-[#F3E3A2]">
                    {initials(review.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
                      {review.name}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {review.city}
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
