import { z } from "zod";

export const bookingSchema = z.object({
  tripType: z.enum(["one-way", "round-trip", "airport", "local"]),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  customerName: z.string().min(2, "Name is required").max(80),
  email: z.string().email().optional().or(z.literal("")),
  pickup: z.object({ name: z.string().min(2), lat: z.number(), lng: z.number() }),
  drop: z.object({ name: z.string().min(2), lat: z.number(), lng: z.number() }),
  pickupDateTime: z.string().min(1),
  returnDate: z.string().optional(),
  vehicleId: z.string().min(1),
  distanceKm: z.number().min(0),
  durationMin: z.number().min(0).optional(),
  notes: z.string().max(500).optional(),
  honeypot: z.string().max(0).optional(),
});


