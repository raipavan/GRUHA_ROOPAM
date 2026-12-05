import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  if (expected) {
    const header = request.headers.get("x-revalidate-secret");
    const url = new URL(request.url);
    const param = url.searchParams.get("secret");
    if (header !== expected && param !== expected) {
      return NextResponse.json({ message: "Invalid revalidation secret" }, { status: 401 });
    }
  }

  revalidateTag("strapi", "max");
  revalidatePath("/", "layout");

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
