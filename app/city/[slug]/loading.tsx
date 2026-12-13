import { DetailSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading city</span>
      <PageHeaderSkeleton titleWidth="w-[min(24rem,82%)]" />
      <DetailSkeleton />
    </div>
  );
}
