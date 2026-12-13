import { DetailSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading route</span>
      <PageHeaderSkeleton titleWidth="w-[min(34rem,92%)]" />
      <DetailSkeleton />
    </div>
  );
}
