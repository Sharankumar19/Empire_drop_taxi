import Image from "next/image";
import { getVehicles } from "@/lib/db/data";
import { generatePageMetadata } from "@/lib/metadata";
import { vehicleImage } from "@/lib/vehicle-images";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Tariff | Empire Drop Taxi | One-way Cab Fare Rates",
  description:
    "View Empire Drop Taxi's fare rates for the Swift Dzire, Toyota Etios, Innova Crysta and Force Urbania. Distance-based pricing, driver allowance, night charges and minimum kilometre requirements. Get a clear fare estimate before you book.",
});

export default async function RatesPage() {
  const vehicles = await getVehicles();

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10 md:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow text-muted-foreground">Tariff</p>
        <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">
          Clear fares, no surprises
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Every vehicle is air-conditioned and charged by the kilometre. Pick
          the car that suits your group and luggage — the fare is calculated on
          distance, with driver allowance and minimum-kilometre rules shown
          below.
        </p>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {vehicles.map((v: any) => {
          const name = String(v.name);
          const slug = String(v.slug);
          const rate = Number(v.ratePerKm);
          const seats = Number(v.seats);
          const bags = Number(v.bags);
          const minKm = Number(v.minKmPerDay);
          const bata = Number(v.driverBata);
          const night = Number(v.nightChargePercent);

          return (
            <article
              key={String(v._id || slug)}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white"
            >
              <div className="relative aspect-[7/4] overflow-hidden bg-background">
                <Image
                  src={v.image || vehicleImage(slug, name)}
                  alt={name}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-contain p-4"
                />
                <span className="absolute right-3 top-3 rounded-full bg-[#3D4348] px-3 py-1 text-sm font-bold text-white">
                  ₹{rate}
                  <span className="text-[0.65rem] font-semibold text-white/70">
                    /km
                  </span>
                </span>
              </div>

              <div className="flex flex-1 flex-col border-t border-border p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-heading text-lg font-semibold leading-tight">
                    {name}
                  </h2>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                    AC
                  </span>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {seats} seats · {bags} bags
                </p>

                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-background/60 p-3 text-center">
                  <div>
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                      Rate
                    </dt>
                    <dd className="mt-1 font-heading text-base font-bold">
                      ₹{rate}
                      <span className="text-[0.6rem] font-semibold text-muted-foreground">
                        /km
                      </span>
                    </dd>
                  </div>
                  <div className="border-x border-border">
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                      Min km/day
                    </dt>
                    <dd className="mt-1 font-heading text-base font-bold">
                      {minKm}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                      Bata/day
                    </dt>
                    <dd className="mt-1 font-heading text-base font-bold">
                      ₹{bata}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Night charge {night}% between 10 PM and 6 AM. Minimum{" "}
                  {minKm} km applies per day on round trips.
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 text-sm space-y-2">
        <h2 className="font-heading font-bold">Notes</h2>
        <ul className="list-disc pl-5 text-muted-foreground space-y-1">
          <li>Toll charges are extra and paid at actuals.</li>
          <li>Parking fees are extra.</li>
          <li>State permit charges (interstate) are extra.</li>
          <li>Driver allowance (bata) per day as above.</li>
          <li>Night charges apply between 10 PM and 6 AM.</li>
          <li>Minimum km per day applies for round trips.</li>
          <li>Pay to driver after the trip (cash/UPI). No advance payment.</li>
        </ul>
      </div>
    </div>
  );
}
