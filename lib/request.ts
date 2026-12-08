export function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    const protocol = process.env.VERCEL || process.env.CONTACT_DEPLOYMENT === "netlify"
      ? "https:"
      : target.protocol;
    return source.origin === origin && source.protocol === protocol &&
      (process.env.SITE_URL
        ? source.origin === new URL(process.env.SITE_URL).origin
        : source.host === (request.headers.get("host") || target.host));
  } catch {
    return false;
  }
}

export function isJson(request: Request) {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}

export async function readJson(request: Request, maxBytes: number) {
  if (Number(request.headers.get("content-length")) > maxBytes) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}
