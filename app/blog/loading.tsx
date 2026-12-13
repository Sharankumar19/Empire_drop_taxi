import { CardGridSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading travel notes</span>
      <PageHeaderSkeleton titleWidth="w-[min(20rem,78%)]" />
      <div className="page-shell py-12 md:py-16">
        <CardGridSkeleton count={6} />
      </div>
    </div>
  );
}
