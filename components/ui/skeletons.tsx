import { cn } from "@/lib/utils";

function Block({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-muted motion-reduce:animate-none",
        className
      )}
    />
  );
}

export function SkeletonLine({
  className,
  width = "w-full",
}: {
  className?: string;
  width?: string;
}) {
  return <Block className={cn("h-2.5", width, className)} />;
}

/** Header used by every inner page skeleton. */
export function PageHeaderSkeleton({
  titleWidth = "w-[min(28rem,82%)]",
}: {
  titleWidth?: string;
}) {
  return (
    <div className="border-b border-border bg-background">
      <div className="page-shell py-14 md:py-20">
        <SkeletonLine className="mb-6" width="w-24" />
        <Block className={cn("h-12 md:h-16", titleWidth)} />
        <div className="mt-6 max-w-xl space-y-3">
          <SkeletonLine />
          <SkeletonLine width="w-[78%]" />
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({
  count = 9,
  media = false,
}: {
  count?: number;
  media?: boolean;
}) {
  return (
    <div className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="bg-white p-5">
          {media && <Block className="mb-5 h-36 w-full" />}
          <SkeletonLine width="w-2/3" />
          <SkeletonLine className="mt-3" width="w-1/2" />
          <div className="mt-6 flex items-center justify-between">
            <SkeletonLine width="w-16" />
            <Block className="size-7" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden border border-border bg-white">
      <div className="grid grid-cols-4 gap-4 border-b border-border bg-muted/60 p-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonLine key={index} width={index === 0 ? "w-20" : "w-12"} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-4 gap-4 border-b border-border p-4 last:border-b-0"
        >
          <SkeletonLine width="w-28" />
          <SkeletonLine width="w-10" />
          <SkeletonLine width="w-14" />
          <SkeletonLine width="w-16" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="page-shell grid gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <SkeletonLine width="w-full" />
        <SkeletonLine width="w-[92%]" />
        <SkeletonLine width="w-[86%]" />
        <SkeletonLine width="w-[64%]" />
        <SkeletonLine className="mt-8" width="w-full" />
        <SkeletonLine width="w-[88%]" />
        <SkeletonLine width="w-[72%]" />
      </div>
      <div className="border border-border bg-white p-6">
        <SkeletonLine width="w-24" />
        <Block className="mt-5 h-10 w-40" />
        <div className="mt-8 space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Block className="size-9 shrink-0" />
              <SkeletonLine width="w-2/3" />
            </div>
          ))}
        </div>
        <Block className="mt-8 h-12 w-full" />
      </div>
    </div>
  );
}

export function BookingPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center gap-3">
        <Block className="size-7 rounded-full" />
        <Block className="h-px w-8" />
        <Block className="size-7 rounded-full" />
        <Block className="h-px w-8" />
        <Block className="size-7 rounded-full" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4 border border-border bg-white p-5">
          <Block className="h-8 w-3/4" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="h-11 w-full" />
          <Block className="mt-3 h-12 w-full" />
        </div>
        <div>
          <SkeletonLine className="mb-5" width="w-40" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="border border-border bg-white">
                <Block className="h-36 w-full" />
                <div className="space-y-3 p-4">
                  <SkeletonLine width="w-2/3" />
                  <SkeletonLine width="w-1/2" />
                  <Block className="ml-auto h-6 w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TrackPageSkeleton() {
  return (
    <div className="page-shell max-w-md py-14 md:py-20">
      <SkeletonLine width="w-40" />
      <div className="mt-8 space-y-5">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <SkeletonLine width="w-24" />
            <Block className="h-11 w-full" />
          </div>
        ))}
        <Block className="h-11 w-full" />
      </div>
    </div>
  );
}
