import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstashEnv = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);

const redis = hasUpstashEnv ? Redis.fromEnv() : null;

export const flagRateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "10 m"),
      prefix: "abangdvo:flag",
    })
  : null;

export const submitRateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(3, "1 h"),
      prefix: "abangdvo:submit",
    })
  : null;

let hasWarnedMissingUpstash = false;

/**
 * Enforces sliding-window rate limits for public mutations.
 * Falls back to `{ success: true }` when Upstash env vars are not configured.
 */
export async function checkRateLimit(
  limiter: "flag" | "submit",
  identifier: string
): Promise<{ success: boolean }> {
  const instance = limiter === "flag" ? flagRateLimiter : submitRateLimiter;

  if (!instance) {
    if (!hasWarnedMissingUpstash) {
      hasWarnedMissingUpstash = true;
      console.warn(
        "[redis] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set; rate limiting is bypassed."
      );
    }
    return { success: true };
  }

  const { success } = await instance.limit(identifier);
  return { success };
}
