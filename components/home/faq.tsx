import Link from "next/link";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { homeFaqs } from "@/lib/faqs";
import { site, whatsappLink } from "@/lib/site";

export function FAQ() {
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${site.url}/#faq`,
    mainEntity: homeFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  }).replace(/</g, "\\u003c");

  return (
    <section
      aria-labelledby="faq-heading"
      className="bg-background py-20 md:py-28"
    >
      <div className="page-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 xl:gap-24">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-center gap-3">
            <span className="eyebrow text-muted-foreground">Questions</span>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
            <span className="text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
              08
            </span>
          </div>

          <h2
            id="faq-heading"
            className="display mt-6 text-[clamp(2.3rem,4.6vw,4rem)] text-foreground"
          >
            The details,
            <br />
            settled.
          </h2>

          <p className="serif-note mt-3 text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight text-muted-foreground">
            Before you book.
          </p>

          <p className="prose-editorial mt-6 max-w-sm">
            Everything about fares, payments and the trip itself. If something
            is still unclear, our travel desk answers directly.
          </p>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Talk to the travel desk
            </p>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              {site.phoneDisplay && (
                <a
                  href={site.phoneHref}
                  className="link-line w-fit font-semibold text-foreground"
                >
                  {site.phoneDisplay}
                </a>
              )}
              <a
                href={whatsappLink(
                  "Hello Empire Drop Taxi, I have a question about a booking."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-fit items-center gap-1.5 font-semibold text-foreground"
              >
                Message on WhatsApp
                <ArrowUpRight
                  className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <p className="mt-6 max-w-sm text-xs leading-5 text-muted-foreground">
            For a full breakdown of rates and inclusions, read the{" "}
            <Link href="/rates" className="link-line text-foreground">
              tariff page
            </Link>
            .
          </p>
        </Reveal>

        <div className="border-t border-border">
          <AccordionPrimitive.Root multiple className="w-full">
            {homeFaqs.map((faq, index) => (
              <AccordionPrimitive.Item
                key={faq.q}
                value={`faq-${index}`}
                className="border-b border-border"
              >
                <AccordionPrimitive.Header className="flex">
                  <AccordionPrimitive.Trigger className="group flex w-full items-start justify-between gap-5 py-5 text-left md:gap-8 md:py-6">
                    <span className="flex items-start gap-4 md:gap-6">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 shrink-0 font-heading text-[0.66rem] font-bold tracking-[0.12em] text-muted-foreground"
                      >
                        0{index + 1}
                      </span>
                      <span className="font-heading text-[1.05rem] font-semibold leading-snug tracking-[-0.035em] text-foreground md:text-xl">
                        {faq.q}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-7 shrink-0 items-center justify-center border border-border text-foreground transition-colors group-hover:border-[#3D4348] group-data-[panel-open]:border-[#3D4348] group-data-[panel-open]:bg-brand"
                    >
                      <Plus className="size-3.5 group-data-[panel-open]:hidden" />
                      <Minus className="hidden size-3.5 group-data-[panel-open]:block" />
                    </span>
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>

                <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:h-0 data-starting-style:h-0">
                  <p className="max-w-2xl pb-6 pl-[2.1rem] pr-9 text-sm leading-6 text-muted-foreground md:pb-7 md:pl-[2.6rem] md:text-[0.95rem] md:leading-7">
                    {faq.a}
                  </p>
                </AccordionPrimitive.Panel>
              </AccordionPrimitive.Item>
            ))}
          </AccordionPrimitive.Root>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
    </section>
  );
}
