import {
  PageHeaderSkeleton,
  CardGridSkeleton,
  BookingPageSkeleton,
} from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>

      <section className="bg-[#3D4348]">
        <PageHeaderSkeleton titleWidth="w-[min(28rem,82%)]" />
      </section>

      <div className="page-shell py-16 md:py-24">
        <div className="flex items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="h-2.5 w-24 animate-pulse bg-muted motion-reduce:animate-none" />
            <div className="h-9 w-56 animate-pulse bg-muted motion-reduce:animate-none md:h-12 md:w-72" />
          </div>
          <div className="hidden h-3 w-40 animate-pulse bg-muted motion-reduce:animate-none sm:block" />
        </div>

        <CardGridSkeleton count={6} media={true} />
      </div>

      <BookingPageSkeleton />
    </div>
  );
}