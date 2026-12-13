import { CardGridSkeleton, PageHeaderSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading cities</span>
      <PageHeaderSkeleton titleWidth="w-[min(26rem,88%)]" />
      <div className="page-shell py-12 md:py-16">
        <CardGridSkeleton count={8} media />
      </div>
    </div>
  );
}
