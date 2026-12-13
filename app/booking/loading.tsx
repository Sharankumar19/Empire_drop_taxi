import { BookingPageSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading booking form</span>
      <BookingPageSkeleton />
    </div>
  );
}
