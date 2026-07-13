import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { connectDB } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);

    // 1) Rate limit ---------------------------------------------------------
    const rl = await rateLimit(ip);
    const rlHeaders: Record<string, string> = {
      "X-RateLimit-Limit": String(rl.limit),
      "X-RateLimit-Remaining": String(rl.remaining),
      "X-RateLimit-Reset": String(rl.reset),
    };

    if (!rl.success) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            ...rlHeaders,
            "Retry-After": String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))),
          },
        }
      );
    }

    // 2) Parse JSON ---------------------------------------------------------
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400, headers: rlHeaders }
      );
    }

    // 3) Validate -----------------------------------------------------------
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 422, headers: rlHeaders }
      );
    }

    const { company, ...data } = parsed.data;

    // 4) Honeypot — silently accept & drop bot submissions ------------------
    if (company && company.length > 0) {
      return NextResponse.json(
        { success: true, message: "Thanks for your message!" },
        { status: 200, headers: rlHeaders }
      );
    }

    // 5) Persist to MongoDB — lazy load Contact model ----------------------
    await connectDB();
    const { default: Contact } = await import("@/models/Contact");
    const saved = await Contact.create({
      ...data,
      meta: {
        ip,
        userAgent: (req.headers.get("user-agent") ?? "").slice(0, 500),
      },
    });

    // 6) Send emails — lazy load resend, failure doesn't lose the message --
    try {
      const { sendContactEmails } = await import("@/lib/resend");
      await sendContactEmails(data);
    } catch (emailErr) {
      console.error("[contact] email send failed:", emailErr);
    }

    return NextResponse.json(
      { success: true, message: "Your message has been sent.", id: String(saved._id) },
      { status: 201, headers: rlHeaders }
    );
  } catch (err) {
    console.error("[contact] unexpected error:", err);
    return NextResponse.json(
      { success: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
