import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function getReporterHash(): Promise<string> {
  const reqHeaders = await headers();
  const forwardedFor = reqHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const ip = forwardedFor || reqHeaders.get("x-real-ip")?.trim() || "unknown";
  const userAgent = reqHeaders.get("user-agent") ?? "unknown";

  return createHash("sha256").update(`${ip}:${userAgent}`).digest("hex");
}
