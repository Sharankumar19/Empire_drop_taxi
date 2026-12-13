import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Clock3,
  Plane,
  Repeat,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

interface Service {
  title: string;
  description: string;
  href: string;
  image: string;
  alt: string;
  tag?: string;
  icon: LucideIcon;
  span: string;
}

const services: Service[] = [
  {
    title: "One-way drop",
    description:
      "Point-to-point outstation travel. You pay for the direction you go, not the empty return.",
    href: "/booking?trip=oneway",
    image: "/images/editorial/road.jpg",
    alt: "An open highway at dusk",
    tag: "Most booked",
    icon: CarFront,
    span: "md:col-span-7",
  },
  {
    title: "Round trip",
    description:
      "A car and driver for the whole journey, with a clear daily minimum and no surprises.",
    href: "/booking?trip=roundtrip",
    image: "/images/editorial/roadtrip.jpg",
    alt: "A car on a scenic road trip",
    icon: Repeat,
    span: "md:col-span-5",
  },
  {
    title: "Airport transfer",
    description:
      "Timed pickups and drops for early flights, late arrivals and everything in between.",
    href: "/booking?trip=airport",
    image: "/images/editorial/airport.jpg",
    alt: "An airport terminal at night",
    icon: Plane,
    span: "md:col-span-5",
  },
  {
    title: "Local rental",
    description:
      "Hourly or daily city use for meetings, errands, family visits and events.",
    href: "/booking?trip=local",
    image: "/images/editorial/drive.jpg",
    alt: "A driver on a city road",
    icon: Clock3,
    span: "md:col-span-7",
  },
];

export function Services() {
  return (
    // <section
    //   aria-labelledby="services-heading"
    //   className="border-y border-border bg-white py-20 md:py-28"
    // >
    //   <div className="page-shell">
    //     <Reveal>
    //       <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
    //         <div>
    //           <div className="flex items-center gap-3">
    //             <span className="eyebrow text-muted-foreground">
    //               How we travel
    //             </span>
    //             <span className="h-px w-12 bg-brand" aria-hidden="true" />
    //             <span className="text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
    //               02
    //             </span>
    //           </div>
    //           <h2
    //             id="services-heading"
    //             className="display mt-5 text-[clamp(2.3rem,4.6vw,4rem)] text-foreground"
    //           >
    //             Four ways
    //             <br />
    //             to take the road.
    //           </h2>
    //         </div>

    //         <p className="max-w-sm text-sm leading-6 text-muted-foreground md:pb-1">
    //           Pick the format that fits the trip. Fares are shown before you
    //           confirm, and you always pay the driver after the journey.
    //         </p>
    //       </div>
    //     </Reveal>

    //     <div className="mt-10 grid gap-3 md:grid-cols-12">
    //       {services.map((service) => {
    //         const Icon = service.icon;
    //         return (
    //           <Reveal key={service.title} className={service.span}>
    //             <Link
    //               href={service.href}
    //               className="group relative flex min-h-[19rem] flex-col justify-between overflow-hidden bg-[#3D4348] p-6 text-white md:min-h-[22rem] md:p-7"
    //             >
    //               <Image
    //                 src={service.image}
    //                 alt={service.alt}
    //                 fill
    //                 sizes="(max-width: 768px) 100vw, 58vw"
    //                 className="object-cover opacity-60 saturate-[0.85] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    //               />
    //               <div
    //                 aria-hidden="true"
    //                 className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,12,0.25)_0%,rgba(12,12,12,0.2)_45%,rgba(12,12,12,0.88)_100%)]"
    //               />

    //               <div className="relative flex items-start justify-between gap-4">
    //                 <span className="flex items-center gap-2 border border-white/25 bg-black/20 px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] backdrop-blur-sm">
    //                   {Icon ? (
    //                     <Icon className="size-3.5" aria-hidden="true" />
    //                   ) : (
    //                     <ArrowRight className="size-3.5" aria-hidden="true" />
    //                   )}
    //                   {service.tag ?? "Book a cab"}
    //                 </span>
    //                 <span className="flex size-9 items-center justify-center border border-white/25 bg-black/20 transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
    //                   <ArrowUpRight className="size-4" aria-hidden="true" />
    //                 </span>
    //               </div>

    //               <div className="relative max-w-lg">
    //                 <h3 className="font-heading text-2xl font-semibold tracking-[-0.045em] md:text-3xl">
    //                   {service.title}
    //                 </h3>
    //                 <p className="mt-2 max-w-md text-sm leading-6 text-white/70">
    //                   {service.description}
    //                 </p>
    //                 <span className="mt-5 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[0.72rem] font-bold uppercase tracking-[0.12em] transition-colors group-hover:border-brand group-hover:text-brand">
    //                   Book this ride
    //                   <ArrowRight className="size-3.5" aria-hidden="true" />
    //                 </span>
    //               </div>
    //             </Link>
    //           </Reveal>
    //         );
    //       })}
    //     </div>
    //   </div>
    // </section>
    <></>
  );
}
