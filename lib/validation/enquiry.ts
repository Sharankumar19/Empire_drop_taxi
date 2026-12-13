import { z } from "zod";
export const enquirySchema = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  message: z.string().min(5).max(1000),
});
