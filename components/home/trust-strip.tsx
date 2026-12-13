import {
  BadgeIndianRupee,
  CarFront,
  Clock3,
  ReceiptText,
  ShieldCheck,
  Snowflake,
} from "lucide-react";

const items = [
  { icon: BadgeIndianRupee, label: "One-way fares" },
  { icon: ShieldCheck, label: "Verified drivers" },
  { icon: ReceiptText, label: "No advance payment" },
  { icon: Snowflake, label: "AC vehicles" },
  { icon: Clock3, label: "24×7 booking support" },
  { icon: CarFront, label: "Sedan to 12-seater" },
];

export function TrustStrip() {
  return (
    <section
      aria-label="What every Empire booking includes"
      className="marquee overflow-hidden border-b border-border bg-white"
    >
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className="flex items-center"
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={`${copy}-${item.label}`}
                  className="flex items-center gap-2.5 whitespace-nowrap px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-muted-foreground md:px-9"
                >
                  <Icon
                    className="size-3.5 text-foreground"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {item.label}
                  <span
                    aria-hidden="true"
                    className="ml-6 size-1 rotate-45 bg-brand md:ml-9"
                  />
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
