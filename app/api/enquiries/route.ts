import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { Enquiry } from "@/models/Enquiry";
import { enquirySchema } from "@/lib/validation/enquiry";
import { sanitize } from "@/lib/security/sanitize";
import { clientIp, isRateLimited } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  if (isRateLimited(`enquiry:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try { body = sanitize(await req.json()); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  try {
    await connectSequelize();
    await Enquiry.create({ ...parsed.data, source: "web" });
  } catch {
    // still success for UX
  }
  return NextResponse.json({ ok: true });
}
