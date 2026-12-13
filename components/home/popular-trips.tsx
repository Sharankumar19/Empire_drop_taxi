"use client";

import Image from "next/image";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { whatsappLink } from "@/lib/site";
import type { PopularTripSummary } from "@/lib/types";

function formatPrice(price: number) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

function bookingMessage(trip: PopularTripSummary) {
  return `Hello Empire Drop Taxi, I would like to book a cab from ${trip.fromCity} to ${trip.toCity}. Displayed price: ${formatPrice(Number(trip.price))}.`;
}

export function PopularTrips({ trips }: { trips: PopularTripSummary[] }) {
  if (!trips.length) return null;

  return (
    // <section aria-labelledby="popular-trips-heading" className="bg-[#FCFCFA] py-20 md:py-28">
    //   <div className="page-shell">
    //     <Reveal>
    //       <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
    //         <div>
    //           <div className="flex items-center gap-3">
    //             <span className="eyebrow text-muted-foreground">Popular trips</span>
    //             <span className="h-px w-12 bg-brand" aria-hidden="true" />
    //           </div>
    //           <h2 id="popular-trips-heading" className="display mt-5 text-[clamp(2rem,4.4vw,3.8rem)] text-foreground">
    //             Popular trips,
    //             <br />
    //             ready to book.
    //           </h2>
    //           <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
    //             Choose a popular route and book instantly on WhatsApp with the trip details pre-filled.
    //           </p>
    //         </div>
    //       </div>
    //     </Reveal>

    //     <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
    //       {trips.map((trip, index) => {
    //         const image = trip.vehicleImage || "/images/fleet/swift-dzire.png";
    //         const price = formatPrice(Number(trip.price));
    //         const href = whatsappLink(bookingMessage(trip));
    //         return (
    //           <Reveal key={trip.id || `${trip.fromCity}-${trip.toCity}-${index}`} delay={index * 0.05}>
    //             <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    //               <div className="relative aspect-[4/3] overflow-hidden bg-[#F7F6F2]">
    //                 <Image
    //                   src={image}
    //                   alt={`${trip.fromCity} to ${trip.toCity} cab`}
    //                   fill
    //                   sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
    //                   priority={index === 0}
    //                   className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.03]"
    //                 />
    //                 <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-foreground shadow-sm">
    //                   Popular trip
    //                 </div>
    //               </div>

    //               <div className="flex flex-1 flex-col p-5">
    //                 <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
    //                   One-way drop taxi
    //                 </p>
    //                 <h3 className="mt-2 font-heading text-xl font-semibold tracking-[-0.03em] text-foreground">
    //                   {trip.fromCity}
    //                   <span className="mx-2 text-brand">→</span>
    //                   {trip.toCity}
    //                 </h3>

    //                 <div className="mt-4 flex items-end justify-between gap-3">
    //                   <div>
    //                     <p className="text-xs font-medium text-muted-foreground">Starting price</p>
    //                     <p className="mt-1 font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground">
    //                       {price}
    //                     </p>
    //                   </div>
    //                 </div>

    //                 <a
    //                   href={href}
    //                   target={href.startsWith("http") ? "_blank" : undefined}
    //                   rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
    //                   className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white transition-colors hover:bg-[#1fb85a]"
    //                   aria-label={`Book ${trip.fromCity} to ${trip.toCity} on WhatsApp for ${price}`}
    //                 >
    //                   <MessageCircle className="h-4 w-4" />
    //                   Book Now
    //                   <ArrowRight className="h-4 w-4" />
    //                 </a>
    //               </div>
    //             </article>
    //           </Reveal>
    //         );
    //       })}
    //     </div>
    //   </div>
    // </section>
    <></>
  );
}
