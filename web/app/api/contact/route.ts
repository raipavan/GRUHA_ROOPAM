import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || !body.name || !body.email || !body.message) {
    return NextResponse.json(
      { ok: false, error: "Name, email and message are required." },
      { status: 400 },
    );
  }

  const strapiUrl = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");
  const token = process.env.STRAPI_TOKEN;

  try {
    const response = await fetch(`${strapiUrl}/api/enquiries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        data: {
          name: body.name,
          email: body.email,
          phone: body.phone ?? "",
          projectType: body.projectType ?? "",
          budget: body.budget ?? "",
          message: body.message,
          source: "website",
        },
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      console.warn("[contact] Strapi rejected the enquiry:", response.status, await response.text());
    }
  } catch (error) {
    console.warn("[contact] Could not reach Strapi; enquiry was not stored.", error);
  }

  return NextResponse.json({ ok: true });
}
