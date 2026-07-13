import { connectDB } from "./db";
import RateLimit from "@/models/RateLimit";

/**
 * Fixed-window rate limiter backed by MongoDB (reuses your existing database —
 * no extra service to provision). Atomic `$inc` upsert makes it safe across
 * concurrent serverless invocations.
 *
 * Defaults: 5 requests / 10 minutes per identifier (usually the client IP).
 * Override with RATE_LIMIT_MAX and RATE_LIMIT_WINDOW_MS.
 *
 * For very high traffic or multi-region edge, swap this for @upstash/ratelimit
 * (Redis) — the route handler interface stays identical (see README).
 */

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 10 * 60 * 1000);
const MAX = Number(process.env.RATE_LIMIT_MAX ?? 5);

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // epoch ms when the window resets
}

export async function rateLimit(identifier: string): Promise<RateLimitResult> {
  await connectDB();

  const now = Date.now();
  const windowStart = now - (now % WINDOW_MS);
  const _id = `${identifier}:${windowStart}`;
  const expireAt = new Date(windowStart + WINDOW_MS);

  let doc;
  try {
    doc = await RateLimit.findOneAndUpdate(
      { _id },
      {
        $inc: { count: 1 },
        $setOnInsert: { expireAt },
      },
      { new: true, upsert: true, writeConcern: { w: "majority" } }
    ).lean();
  } catch (err: any) {
    // E11000 = duplicate key — two concurrent requests raced on insert.
    // Re-fetch the document that the winning request created.
    if (err?.code === 11000) {
      doc = await RateLimit.findOneAndUpdate(
        { _id },
        { $inc: { count: 1 } },
        { new: true, writeConcern: { w: "majority" } }
      ).lean();
    } else {
      throw err;
    }
  }

  const count = doc?.count ?? 1;

  return {
    success: count <= MAX,
    limit: MAX,
    remaining: Math.max(0, MAX - count),
    reset: windowStart + WINDOW_MS,
  };
}
