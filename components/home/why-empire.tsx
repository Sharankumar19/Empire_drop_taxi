import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AmbientField } from "@/components/motion/ambient-field";
import { Reveal } from "@/components/motion/reveal";

const points = [
  {
    title: "One way, not both ways",
    body: "You book a single direction. The empty return leg is never added to your fare, which is where most of the saving comes from.",
  },
  {
    title: "The full fare, before you go",
    body: "Distance, vehicle rate, driver allowance and any night charge are shown before you confirm. Toll, parking and interstate permits stay at actuals.",
  },
  {
    title: "Drivers we can vouch for",
    body: "Every driver is verified before joining and knows the outstation routes they run. You get the driver and vehicle details before pickup.",
  },
  {
    title: "Pay after you arrive",
    body: "No advance payment and no online checkout. Settle the fare directly with your driver by cash or UPI once the trip is complete.",
  },
];

export function WhyEmpire() {
  return (
    // <section
    //   aria-labelledby="why-empire-heading"
    //   className="relative isolate overflow-hidden bg-background py-20 md:py-28"
    // >
    //   <AmbientField />
    //   <div className="page-shell relative grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 xl:gap-24">
    //     <Reveal className="lg:sticky lg:top-28 lg:self-start">
    //       <div className="flex items-center gap-3">
    //         <span className="eyebrow text-muted-foreground">Why Empire</span>
    //         <span className="h-px flex-1 bg-border" aria-hidden="true" />
    //         <span className="text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
    //           01
    //         </span>
    //       </div>

    //       <h2
    //         id="why-empire-heading"
    //         className="display mt-6 text-[clamp(2.4rem,5vw,4.3rem)] text-foreground"
    //       >
    //         Built around
    //         <br />
    //         one simple idea.
    //       </h2>

    //       <p className="serif-note mt-3 text-[clamp(1.45rem,2.5vw,2rem)] leading-tight text-muted-foreground">
    //         You shouldn&apos;t pay for the return.
    //       </p>

    //       <p className="prose-editorial mt-6 max-w-md">
    //         A conventional outstation cab bills the car for the journey there
    //         and back. A one-way drop bills only the side you travel. That is
    //         the whole premise of Empire — and the reason the fare stays honest.
    //       </p>

    //       <Link
    //         href="/rates"
    //         className="group mt-8 inline-flex items-center gap-2 border-b border-[#3D4348] pb-1 text-sm font-bold text-foreground"
    //       >
    //         See the full tariff
    //         <ArrowUpRight
    //           className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    //           aria-hidden="true"
    //         />
    //       </Link>

    //       <figure className="relative z-0 mt-10">
    //         <div className="relative aspect-[4/3] overflow-hidden bg-muted">
    //           <Image
    //             src="/images/editorial/drive.jpg"
    //             alt="A driver at the wheel on an outstation route"
    //             fill
    //             sizes="(max-width: 1024px) 100vw, 46vw"
    //             className="object-cover"
    //           />
    //         </div>
    //         <div
    //           aria-hidden="true"
    //           className="absolute -bottom-3 -right-3 -z-10 h-24 w-24 bg-brand md:h-32 md:w-32"
    //         />
    //         <figcaption className="mt-3 flex items-center justify-between text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
    //           <span>On the road, Tamil Nadu</span>
    //           <span>01 / 04</span>
    //         </figcaption>
    //       </figure>
    //     </Reveal>

    //     <div>
    //       <ol className="border-t border-border">
    //         {points.map((point, index) => (
    //           <li
    //             key={point.title}
    //             className="group border-b border-border py-7 md:py-8"
    //           >
    //             <div className="flex gap-5">
    //               <span className="mt-1 text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
    //                 0{index + 1}
    //               </span>
    //               <div>
    //                 <h3 className="font-heading text-xl font-semibold tracking-[-0.04em] text-foreground md:text-2xl">
    //                   {point.title}
    //                 </h3>
    //                 <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
    //                   {point.body}
    //                 </p>
    //               </div>
    //             </div>
    //           </li>
    //         ))}
    //       </ol>

    //       <div className="mt-7 flex items-start gap-4 bg-white p-5">
    //         <span
    //           aria-hidden="true"
    //           className="mt-1 block h-10 w-10 shrink-0 bg-brand"
    //         />
    //         <p className="text-sm leading-6 text-muted-foreground">
    //           <strong className="font-bold text-foreground">
    //             The fare you see is based on your trip.
    //           </strong>{" "}
    //           Choose the vehicle and date in the booking flow and the estimated
    //           total updates before you confirm.
    //         </p>
    //       </div>
    //     </div>
    //   </div>
    // </section>
    <></>
  );
}
