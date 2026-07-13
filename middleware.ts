import { NextRequest, NextResponse } from "next/server";

function getCorsHeaders(origin: string | null): Record<string, string> {
  // Read env per-request so changes take effect without redeploying
  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const allowedMethods = process.env.CORS_ALLOWED_METHODS || "POST,OPTIONS";
  const allowedHeaders = process.env.CORS_ALLOWED_HEADERS || "Content-Type";
  const maxAge = process.env.CORS_MAX_AGE || "86400";

  const isAllowed = origin !== null && allowedOrigins.includes(origin);

  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": allowedMethods,
    "Access-Control-Allow-Headers": allowedHeaders,
    "Access-Control-Max-Age": maxAge,
  };

  // Only set the header when origin is actually allowed — never send empty string
  if (isAllowed) {
    headers["Access-Control-Allow-Origin"] = origin!;
  }

  return headers;
}

export function middleware(req: NextRequest) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  // Preflight
  if (req.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: corsHeaders });
  }

  const res = NextResponse.next();
  Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}

export const config = {
  matcher: "/api/:path*",
};
