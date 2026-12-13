import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { connectSequelize } from "@/lib/db/sequelize";
import { Enquiry } from "@/models/Enquiry";
import { enquirySchema } from "@/lib/validation/enquiry";
import { sanitize } from "@/lib/security/sanitize";
import { clientIp, isRateLimited } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  if (isRateLimited(`contact:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = sanitize(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  // Store contact message in DB (admin visibility). Do not block response on DB failure.
  try {
    await connectSequelize();
    await Enquiry.create({ ...data, source: "contact" });
  } catch (e) {
    console.error("Contact enquiry DB save failed", e);
  }

  // SMTP email is exclusively for the Contact form.
  if (!process.env.SMTP_HOST) {
    return NextResponse.json(
      { error: "Contact email service is not configured. Please try again later." },
      { status: 500 }
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    const adminEmail = process.env.ADMIN_EMAIL || "admin@empiredroptaxi.in";
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@empiredroptaxi.in",
      to: adminEmail,
      subject: `New contact enquiry from ${data.name}`,
      text: [
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        `Message: ${data.message}`,
        `Source: contact-form`,
      ].join("\n"),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Contact email failed", e);
    return NextResponse.json(
      { error: "Could not send your message right now. Please try again." },
      { status: 500 }
    );
  }
}
