import { createHash } from "node:crypto";
import { readInquiryDelivery } from "@/lib/contact";
import { parseInquiry } from "@/lib/inquiry";
import { inquiryEmail } from "@/lib/inquiry-email";
import { hasSameOrigin, isJson, readJson } from "@/lib/request";
import { workerBindings } from "@/lib/worker-bindings";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_BYTES = 24576;
const windowMs = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
function json(status: number, code: string, retryAfter?: number) {
  return Response.json(
    { code },
    { status, headers: { "Cache-Control": "no-store", ...(retryAfter && { "Retry-After": String(retryAfter) }) } },
  );
}
function allowed(key: string) {
  const now = Date.now();
  for (const [k, v] of attempts) {
    if (v.expires <= now) attempts.delete(k);
  }
  let bucket = attempts.get(key);
  if (!bucket) {
    if (attempts.size >= 10000) return false;
    bucket = { count: 0, expires: now + windowMs };
    attempts.set(key, bucket);
  }
  return ++bucket.count <= 5;
}
export function GET() {
  const delivery = readInquiryDelivery();
  return Response.json(
    { enabled: Boolean(delivery), siteKey: delivery?.siteKey },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const limiter = workerBindings()?.INQUIRY_LIMITER;
  if (!hasSameOrigin(request)) return json(403, "origin");
  if (!isJson(request)) return json(415, "format");
  let value: unknown;
  try {
    value = await readJson(request, MAX_BYTES);
  } catch (e) {
    return json(e instanceof RangeError ? 413 : 400, "invalid");
  }
  const data = parseInquiry(value);
  if (!data) return json(422, "invalid");
  const delivery = readInquiryDelivery();
  if (!delivery) return json(503, "unconfigured");
  const { apiKey, from, recipient, secret } = delivery;
  try {
    const ip = limiter
      ? request.headers.get("cf-connecting-ip")
      : process.env.CONTACT_DEPLOYMENT === "netlify"
        ? request.headers.get("x-nf-client-connection-ip")
        : process.env.VERCEL
          ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]
          : "local";
    const key = createHash("sha256").update(ip || "unknown").digest("hex");
    const permitted = limiter ? (await limiter.limit({ key })).success : allowed(key);
    if (!permitted) return json(429, "limited", limiter ? 60 : windowMs / 1000);
    if (secret) {
      if (!data.verification) return json(422, "verification");
      const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret, response: data.verification }),
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      if (!check.ok) return json(503, "failed");
      const proof = await check.json();
      if (proof.success !== true || proof.action !== "contact" || proof.hostname !== new URL(request.headers.get("origin")!).hostname)
        return json(422, "verification");
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": "forma/" + data.submissionId,
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: data.email,
        ...inquiryEmail(data),
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (response.status === 409) {
      const conflict = await response.json().catch(() => null);
      if (conflict?.name === "concurrent_idempotent_requests") return json(409, "retry", 2);
    }
    if (!response.ok) return json(502, "failed");
    const result = await response.json();
    if (typeof result.id !== "string" || !result.id.trim())
      return json(502, "failed");
    return json(200, "accepted");
  } catch {
    return json(503, "failed");
  }
}
