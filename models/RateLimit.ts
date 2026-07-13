import { Schema, model, models, type Model } from "mongoose";

/**
 * One document per (identifier + time-window).
 * The `expireAt` field has a TTL index, so MongoDB deletes expired counters
 * automatically — no cron job, no cleanup code.
 */
const RateLimitSchema = new Schema(
  {
    _id: { type: String }, // `${identifier}:${windowStart}`
    count: { type: Number, default: 0 },
    expireAt: { type: Date, index: { expires: 0 } }, // TTL: removed once `expireAt` passes
  },
  { versionKey: false }
);

const RateLimit: Model<{ _id: string; count: number; expireAt: Date }> =
  (models.RateLimit as Model<{ _id: string; count: number; expireAt: Date }>) ||
  model("RateLimit", RateLimitSchema);

export default RateLimit;
