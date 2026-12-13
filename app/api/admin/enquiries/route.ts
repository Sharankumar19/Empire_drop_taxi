import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectSequelize } from "@/lib/db/sequelize";
import { Enquiry } from "@/models/Enquiry";

async function guard() { const s = await auth(); return !!s?.user; }

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectSequelize();
  const enquiries = await Enquiry.findAll({ order: [["createdAt", "DESC"]], raw: true });
  return NextResponse.json({ enquiries });
}
