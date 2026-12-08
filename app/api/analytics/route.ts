import { analyticsEnabled, campaignLabels, events, media, pagePattern, readChoice, sources, tagged } from "@/lib/analytics";
import { hasSameOrigin, isJson, readJson } from "@/lib/request";
import { workerBindings } from "@/lib/worker-bindings";

export async function POST(request: Request) {
  if (!analyticsEnabled) return new Response(null, { status: 404 });
  if (!hasSameOrigin(request) || readChoice(request.headers.get("cookie") || "") !== "granted")
    return new Response(null, { status: 403 });
  if (!isJson(request)) return new Response(null, { status: 415 });
  try {
    const value = await readJson(request, 1024);
    if (!value || typeof value !== "object" || Array.isArray(value)) return new Response(null, { status: 422 });
    const { event, path, source, medium, campaign, tagged: tag } = value as Record<string, unknown>;
    const fields = [
      [event, events], [source, sources], [medium, media], [campaign, campaignLabels], [tag, tagged],
    ] as const;
    if (typeof path !== "string" || !pagePattern.test(path) ||
      fields.some(([entry, options]) => typeof entry !== "string" || !(options as readonly string[]).includes(entry)))
      return new Response(null, { status: 422 });
    const sink = workerBindings()?.SITE_ANALYTICS;
    if (!sink) return new Response(null, { status: 503 });
    sink.writeDataPoint({ blobs: [event, path, source, medium, campaign, tag] as string[] });
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return new Response(null, { status: error instanceof RangeError ? 413 : 400 });
  }
}
