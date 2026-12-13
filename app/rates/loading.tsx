import { PageHeaderSkeleton, TableSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading tariff</span>
      <PageHeaderSkeleton titleWidth="w-48" />
      <div className="page-shell max-w-4xl py-12 md:py-16">
        <TableSkeleton rows={6} />
        <div className="mt-8 space-y-3 border border-border bg-white p-5">
          <div className="h-3 w-24 animate-pulse bg-muted motion-reduce:animate-none" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-2.5 w-[72%] animate-pulse bg-muted motion-reduce:animate-none"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
