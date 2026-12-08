import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { GET, POST } from "../app/api/inquiry/route";
import { inquiryEmail } from "../lib/inquiry-email";
import { parseInquiry } from "../lib/inquiry";
const data = {
  name: "Test Person",
  email: "qa@example.test",
  company: "Example",
  service: "automation",
  budget: "undecided",
  description: "I would like to discuss a workflow integration.",
  deadline: "",
  website: "",
  lang: "en",
  submissionId: randomUUID(),
};
function req(payload: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/inquiry", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "http://localhost",
      ...headers,
    },
    body: JSON.stringify(payload),
  });
}
test("server rejects wrong origin, unsupported media, oversized body and invalid fields", async () => {
  expect(
    (await POST(req(data, { Origin: "https://wrong.example" }))).status,
  ).toBe(403);
  expect((await POST(req(data, { "Content-Type": "text/plain" }))).status).toBe(
    415,
  );
  expect(
    (await POST(req({ ...data, description: "A".repeat(25000) }))).status,
  ).toBe(413);
  for (const field of [
    { website: "bot" },
    { companyWebsite: "javascript:alert(1)" },
    { companyWebsite: "https://person:pass@example.test" },
    { email: "invalid" },
    { email: "victim@example.test,other@example.test" },
    { name: "Name\r\nBcc: qa@example.test" },
    { company: "Example\u0000" },
    { service: "unknown" },
    { budget: "unknown" },
    { description: "no" },
    { deadline: "2027-02-30" },
    { submissionId: "bad" },
  ]) {
    expect((await POST(req({ ...data, ...field }))).status).toBe(422);
  }
});

test("the localized email includes the selected details and escapes user text", () => {
  const input = parseInquiry({
    ...data, lang: "ka", name: "ტესტი", company: 'A & B <example>', service: "sales-growth",
    budget: "gel-15000", goal: "inquiries", deadline: "2027-05-01", companyWebsite: "https://example.test",
    description: '<img src=x>\n"quote"',
  })!;
  const message = inquiryEmail(input);
  expect(message.subject).toContain("გაყიდვების ზრდა");
  for (const field of ["A & B <example>", "15000 ლარამდე", "2027-05-01", "https://example.test", "მივიღოთ მეტი შესაბამისი განაცხადი"]) {
    expect(message.text).toContain(field);
  }
  expect(message.html).toContain('<html lang="ka">');
  expect(message.html).toContain("A &amp; B &lt;example&gt;");
  expect(message.html).toContain("&lt;img src=x&gt;<br>&quot;quote&quot;");
  expect(message.html).not.toContain("<img src=x>");
});
test("provider acknowledgement, errors and quota use simulated transport", async () => {
  const fetchBefore = global.fetch;
  const keys = [
    "RESEND_API_KEY",
    "INQUIRY_FROM",
    "INQUIRY_TO",
    "TURNSTILE_SECRET_KEY",
    "CONTACT_DEPLOYMENT",
  ];
  const before = keys.map((k) => process.env[k]);
  try {
    keys.forEach((k) => delete process.env[k]);
    expect((await POST(req(data))).status).toBe(503);
    expect(await GET().json()).toEqual({ enabled: false });
    Object.assign(process.env, {
      RESEND_API_KEY: "local-test",
      INQUIRY_FROM: "from@example.test",
      INQUIRY_TO: "to@example.test",
    });
    const status = GET();
    expect(await status.json()).toEqual({ enabled: true });
    expect(status.headers.get("Cache-Control")).toBe("no-store");
    global.fetch = async (url, init) => {
      expect(url).toBe("https://api.resend.com/emails");
      const email = JSON.parse(String(init?.body));
      expect(email.reply_to).toBe(data.email);
      expect(email.html).toContain('<html lang="en">');
      expect(email.html).toContain("Up to 5,000 GEL");
      expect(email.text).toContain("Company: —");
      expect(email.text).toContain("Service: —");
      expect(email.text).toContain("Estimated budget: Up to 5,000 GEL");
      expect(new Headers(init?.headers).get("Idempotency-Key")).toBe(
        "forma/" + data.submissionId,
      );
      return Response.json({ id: "test-message" });
    };
    expect(await (await POST(req({
      ...data, company: "", service: "", description: "Guide", budget: "gel-5000",
    }))).json()).toEqual({ code: "accepted" });
    global.fetch = async () => Response.json({});
    expect((await POST(req(data))).status).toBe(502);
    global.fetch = async () => new Response(null, { status: 429 });
    expect((await POST(req(data))).status).toBe(502);
    global.fetch = async () => {
      throw new Error("timeout");
    };
    expect((await POST(req(data))).status).toBe(503);
    expect((await POST(req(data))).status).toBe(503);
    expect((await POST(req(data))).status).toBe(429);
  } finally {
    global.fetch = fetchBefore;
    keys.forEach((k, i) => {
      if (before[i] === undefined) delete process.env[k];
      else process.env[k] = before[i];
    });
  }
});

test("production bot verification gates email delivery", async () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;
  const deployed = new Request("http://internal/api/inquiry", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "https://impression.example",
      "x-nf-client-connection-ip": "192.0.2.45",
    },
    body: JSON.stringify({
      ...data, verification: "temporary-token", companyWebsite: "https://example.test",
    }),
  });
  try {
    process.env = {
      ...originalEnv, SITE_URL: "https://impression.example", CONTACT_DEPLOYMENT: "netlify",
      RESEND_API_KEY: "test-key", INQUIRY_FROM: "from@example.test", INQUIRY_TO: "to@example.test",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "test-site-key",
    };
    delete process.env.TURNSTILE_SECRET_KEY;
    expect((await POST(deployed.clone())).status).toBe(503);
    process.env.TURNSTILE_SECRET_KEY = "test-secret";
    let sendCount = 0;
    let action = "other";
    global.fetch = async (url, init) => {
      if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify")
        return Response.json({ success: true, action, hostname: "impression.example" });
      sendCount++;
      expect(JSON.parse(String(init?.body)).text).toContain("Company website: https://example.test");
      return Response.json({ id: "test-message" });
    };
    expect((await POST(deployed.clone())).status).toBe(422);
    expect(sendCount).toBe(0);
    action = "contact";
    expect((await POST(deployed.clone())).status).toBe(200);
    expect(sendCount).toBe(1);
  } finally {
    process.env = originalEnv;
    global.fetch = originalFetch;
  }
});

test("the Workers binding limits inquiry attempts by hashed client address", async () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;
  const contextKey = Symbol.for("__cloudflare-context__");
  const scope = globalThis as Record<symbol, unknown>;
  const previousContext = scope[contextKey];
  const keys: string[] = [];
  scope[contextKey] = { env: { INQUIRY_LIMITER: { async limit({ key }: { key: string }) {
    keys.push(key);
    return { success: keys.filter((value) => value === key).length === 1 };
  } } } };
  try {
    process.env = { ...originalEnv, RESEND_API_KEY: "test-key", INQUIRY_FROM: "from@example.test", INQUIRY_TO: "to@example.test" };
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    let sent = 0;
    global.fetch = async () => {
      sent++;
      return Response.json({ id: "test-message" });
    };
    const from = (ip: string) => req({ ...data, submissionId: randomUUID() }, { "cf-connecting-ip": ip });
    expect((await POST(from("192.0.2.14"))).status).toBe(200);
    const blocked = await POST(from("192.0.2.14"));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBe("60");
    expect((await POST(from("192.0.2.15"))).status).toBe(200);
    expect(keys[0]).toMatch(/^[a-f0-9]{64}$/);
    expect(keys[2]).not.toBe(keys[0]);
    expect(sent).toBe(2);
  } finally {
    if (previousContext === undefined) delete scope[contextKey];
    else scope[contextKey] = previousContext;
    process.env = originalEnv;
    global.fetch = originalFetch;
  }
});
