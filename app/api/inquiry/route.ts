import { createHash } from "node:crypto";
import { contact } from "@/lib/contact";
import { getServices } from "@/lib/content";
import { budgetLabel, goalLabel, parseInquiry } from "@/lib/inquiry";
export const runtime = "nodejs";
const MAX_BYTES = 24576;
const windowMs = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
function json(status: number, code: string) {
  return Response.json(
    { code },
    { status, headers: { "Cache-Control": "no-store" } },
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
async function body(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BYTES)
    throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const publicHost = request.headers.get("host") || new URL(request.url).host;
  let sameOrigin = false;
  if (origin) {
    try {
      const source = new URL(origin);
      const protocol = process.env.VERCEL || process.env.CONTACT_DEPLOYMENT === "netlify"
        ? "https:"
        : new URL(request.url).protocol;
      sameOrigin =
        source.origin === origin &&
        source.protocol === protocol &&
        (process.env.SITE_URL ? source.origin === new URL(process.env.SITE_URL).origin : source.host === publicHost);
    } catch {
      sameOrigin = false;
    }
  }
  if (!sameOrigin) return json(403, "origin");
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return json(415, "format");
  let value: unknown;
  try {
    value = await body(request);
  } catch (e) {
    return json(e instanceof RangeError ? 413 : 400, "invalid");
  }
  const data = parseInquiry(value);
  if (!data) return json(422, "invalid");
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.INQUIRY_FROM?.trim();
  const recipient = process.env.INQUIRY_TO?.trim() || contact.email;
  if (!apiKey || !from || !recipient)
    return json(503, "unconfigured");
  try {
    const ip = process.env.CONTACT_DEPLOYMENT === "netlify"
      ? request.headers.get("x-nf-client-connection-ip")
      : process.env.VERCEL
        ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]
        : "local";
    const key = createHash("sha256")
      .update(ip || "unknown")
      .digest("hex");
    if (!allowed(key)) return json(429, "limited");
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (process.env.CONTACT_DEPLOYMENT === "netlify" && !secret)
      return json(503, "unconfigured");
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
      if (proof.success !== true || proof.action !== "contact" || proof.hostname !== new URL(origin!).hostname)
        return json(422, "verification");
    }
    const service = getServices("en").find((s) => s.id === data.service)!.title;
    const message = [
      "Name: " + data.name,
      "Company: " + (data.company || "—"),
      "Reply email: " + data.email,
      "Company website: " + (data.companyWebsite || "—"),
      "Language: " + data.lang,
      "Service: " + service,
      "Goal: " + (goalLabel(data.goal, "en") || "—"),
      "Estimated budget: " + budgetLabel(data.budget, "en"),
      "Desired deadline: " + (data.deadline || "—"),
      "",
      data.description,
    ].join("\n");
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
        subject: "IMPRESSION project inquiry — " + service,
        text: message,
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (!response.ok) return json(502, "failed");
    const result = await response.json();
    if (typeof result.id !== "string" || !result.id.trim())
      return json(502, "failed");
    return json(200, "accepted");
  } catch {
    return json(503, "failed");
  }
}
