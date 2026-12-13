"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { Minus, Plus } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({
  items,
  idPrefix = "faq",
}: {
  items: readonly FaqItem[];
  idPrefix?: string;
}) {
  return (
    <AccordionPrimitive.Root multiple className="w-full border-t border-border">
      {items.map((item, index) => (
        <AccordionPrimitive.Item
          key={item.q}
          value={`${idPrefix}-${index}`}
          className="border-b border-border"
        >
          <AccordionPrimitive.Header className="flex">
            <AccordionPrimitive.Trigger className="group flex w-full items-start justify-between gap-5 py-5 text-left md:gap-8 md:py-6">
              <span className="flex items-start gap-4 md:gap-6">
                <span
                  aria-hidden="true"
                  className="mt-1.5 shrink-0 font-heading text-[0.66rem] font-bold tracking-[0.12em] text-muted-foreground"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-heading text-[1.05rem] font-semibold leading-snug tracking-[-0.035em] text-foreground md:text-xl">
                  {item.q}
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
              {item.a}
            </p>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
