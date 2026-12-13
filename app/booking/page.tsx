// import { Suspense } from "react";
// import { BookingFlowWrapped } from "@/components/booking/booking-flow";
// import type { Metadata } from "next";

// export const metadata: Metadata = { title: "Book a Drop Taxi | Empire Drop Taxi" };

// export default function BookingPage() {
//   return (
//     <div className="container mx-auto px-4 py-8">
//       <h1 className="text-3xl font-heading font-bold mb-6">Book your ride</h1>
//       <Suspense fallback={<div>Loading...</div>}>
//         <BookingFlowWrapped />
//       </Suspense>
//     </div>
//   );
// }
import type { Metadata } from "next";
import { BookingFlowWrapped } from "@/components/booking/booking-flow";

export const metadata: Metadata = {
  title: "Book a Drop Taxi, Outstation Cab or Airport Taxi | Empire Drop Taxi",
  description:
    "Book a one-way drop taxi, round trip, airport transfer or local rental in Tamil Nadu and South India. See the fare instantly, choose a Swift Dzire, Toyota Etios, Innova Crysta or Force Urbania, and pay the driver after the trip.",
  // booking links carry query strings (?trip=oneway); point them all at one canonical URL
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 font-heading text-3xl font-bold">Book your ride</h1>
      {/* BookingFlowWrapped already contains the Suspense boundary that useSearchParams needs */}
      <BookingFlowWrapped />
    </div>
  );
}