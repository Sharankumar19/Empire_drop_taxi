import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { FleetShowcase, type FleetVehicle } from "./fleet-showcase";
import type { VehicleSummary } from "@/lib/types";

export function Fleet({ vehicles = [] }: { vehicles?: VehicleSummary[] }) {
  const fleet: FleetVehicle[] = vehicles.map((vehicle) => ({
    id: String(vehicle._id ?? vehicle.id ?? vehicle.slug),
    name: String(vehicle.name),
    slug: String(vehicle.slug),
    seats: Number(vehicle.seats),
    bags: Number(vehicle.bags),
    ac: Boolean(vehicle.ac),
    ratePerKm: Number(vehicle.ratePerKm),
    minKmPerDay: Number(vehicle.minKmPerDay),
    driverBata: Number(vehicle.driverBata),
    image: vehicle.image || undefined,
  }));

  return (
    <section
      aria-labelledby="fleet-heading"
      className="border-y border-border bg-white py-20 md:py-28"
    >
      <div className="page-shell">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="eyebrow text-muted-foreground">The fleet</span>
                <span className="h-px w-12 bg-brand" aria-hidden="true" />
                <span className="text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
                  04
                </span>
              </div>
              <h2
                id="fleet-heading"
                className="display mt-5 text-[clamp(2.3rem,4.6vw,4rem)] text-foreground"
              >
                Pick your space.
              </h2>
            </div>

            <div className="md:max-w-xs md:pb-1">
              <p className="text-sm leading-6 text-muted-foreground">
                Four vehicles, from the Swift Dzire sedan to the 12-seat Force
                Urbania. Every vehicle is air-conditioned and charged by the
                kilometre.
              </p>
              <Link
                href="/rates"
                className="group mt-4 inline-flex items-center gap-2 border-b border-[#3D4348] pb-1 text-sm font-bold text-foreground"
              >
                Compare the tariff
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-10">
          {fleet.length > 0 ? (
            <FleetShowcase vehicles={fleet} />
          ) : (
            <div className="border border-border bg-background px-6 py-14 text-center">
              <p className="font-heading text-xl font-semibold tracking-[-0.04em] text-foreground">
                Fleet details are being updated.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Our team can confirm the right vehicle for your route. Call or
                message us and we will arrange it.
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex h-11 items-center gap-2 bg-[#3D4348] px-5 text-sm font-bold text-white transition-colors hover:bg-brand hover:text-brand-foreground"
              >
                Contact the travel desk
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
