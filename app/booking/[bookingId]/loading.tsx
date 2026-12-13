import { DetailSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading booking status</span>
      <PageHeaderSkeleton titleWidth="w-[min(20rem,76%)]" />
      <DetailSkeleton />
    </div>
  );
}
