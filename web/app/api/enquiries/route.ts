import { NextResponse } from "next/server";
import { sendQuoteEmails, type QuoteEnquiry } from "@/lib/mailer";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readField(record: Record<string, unknown>, key: string): string {
  const val = record[key];
  return typeof val === "string" ? val.trim() : "";
}

async function saveEnquiryToStrapi(enquiry: QuoteEnquiry): Promise<void> {
  const strapiUrl = (process.env.STRAPI_URL || process.env.NEXT_PUBLIC_STRAPI_URL || "").replace(/\/$/, "");
  if (!strapiUrl) return;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.STRAPI_TOKEN) {
    headers.Authorization = `Bearer ${process.env.STRAPI_TOKEN}`;
  }

  const res = await fetch(`${strapiUrl}/api/enquiries`, {
    method: "POST",
    headers,
    body: JSON.stringify({ data: enquiry }),
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) {
    throw new Error(`Strapi returned ${res.status}`);
  }
}

/** Handles website quote submissions: emails the studio inbox and logs to Strapi. */
export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return NextResponse.json({ ok: false, error: "Invalid enquiry payload." }, { status: 400 });
  }

  const body = raw as Record<string, unknown>;
  if (readField(body, "website")) {
    return NextResponse.json({ ok: true });
  }

  const enquiry: QuoteEnquiry = {
    name: readField(body, "name"),
    email: readField(body, "email"),
    phone: readField(body, "phone"),
    projectType: readField(body, "projectType"),
    budget: readField(body, "budget"),
    message: readField(body, "message"),
    source: readField(body, "source") || "website",
  };

  if (
    enquiry.name.length < 1 ||
    enquiry.name.length > 150 ||
    !EMAIL_RE.test(enquiry.email) ||
    enquiry.email.length > 254 ||
    enquiry.message.length < 1 ||
    enquiry.message.length > 5000 ||
    enquiry.phone.length > 40 ||
    enquiry.projectType.length > 120 ||
    enquiry.budget.length > 120
  ) {
    return NextResponse.json(
      { ok: false, error: "Please check your name, email, and project brief." },
      { status: 400 },
    );
  }

  const [mailResult, strapiResult] = await Promise.allSettled([
    sendQuoteEmails(enquiry),
    saveEnquiryToStrapi(enquiry),
  ]);

  if (strapiResult.status === "rejected") {
    console.warn("[api/enquiries] Strapi save failed:", strapiResult.reason);
  }

  if (mailResult.status === "rejected") {
    console.error("[api/enquiries] Email delivery failed:", mailResult.reason);
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to send your enquiry right now. Please try again or email info@griharoopam.com directly.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
