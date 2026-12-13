import { CardGridSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading routes</span>
      <PageHeaderSkeleton titleWidth="w-[min(22rem,80%)]" />
      <div className="page-shell py-12 md:py-16">
        <CardGridSkeleton count={9} />
      </div>
    </div>
  );
}
