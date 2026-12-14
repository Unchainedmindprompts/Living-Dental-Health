// Isolated transport tests: no network requests or real patient emails.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function transpileCjs(filePath) {
  return ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
}

const validationMod = { exports: {} };
vm.runInNewContext(transpileCjs("lib/inquiry-validation.ts"), {
  exports: validationMod.exports,
  module: validationMod,
});

const source = transpileCjs("app/api/contact/route.ts");
let delivery = { data: { id: "test-message" }, error: null };
let sent;
const env = {};
const routeMod = { exports: {} };
vm.runInNewContext(source, {
  exports: routeMod.exports,
  module: routeMod,
  Buffer,
  URL,
  process: { env },
  require(name) {
    if (name === "@/lib/inquiry-validation") return validationMod.exports;
    if (name === "next/server")
      return {
        NextResponse: { json: (data, init) => Response.json(data, init) },
      };
    if (name === "resend")
      return {
        Resend: class {
          emails = {
            send: async (payload) => {
              sent = payload;
              if (delivery instanceof Error) throw delivery;
              return delivery;
            },
          };
        },
      };
    throw new Error(`Unexpected import: ${name}`);
  },
});

const { POST } = routeMod.exports;
async function post(body, headers = {}) {
  return POST(
    new Request("https://example.test/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
}

const validEmailOnly = {
  name: "<Patient>",
  email: "test@example.test",
  message: "<script>private</script>",
};
const validPhoneOnly = {
  name: "Jane Bend",
  phone: "(541) 550-5311",
  message: "Callback please",
};

let noEnvRes = await post(validEmailOnly);
assert.equal(noEnvRes.status, 503);
assert.match(
  noEnvRes.headers.get("content-type") || "",
  /application\/problem\+json/
);
const noEnvProblem = await noEnvRes.json();
assert.equal(noEnvProblem.status, 503);
assert.equal(typeof noEnvProblem.type, "string");
assert.equal(noEnvProblem.detail, noEnvProblem.error);
assert.equal(sent, undefined);
assert.equal((await post("null")).status, 400);
assert.equal((await post("{broken")).status, 400);
assert.equal((await post([])).status, 400);
assert.equal((await post({ name: "Jane", email: 42 })).status, 422);
assert.equal((await post({ name: "", email: "test@example.test" })).status, 422);
assert.equal((await post({ name: "Jane" })).status, 422);
assert.equal((await post({ name: "Jane", email: "invalid" })).status, 422);
assert.equal((await post({ name: "Jane", phone: "123" })).status, 422);
assert.equal((await post({ ...validEmailOnly, name: "x\r\ny" })).status, 422);
assert.equal((await post({ ...validEmailOnly, website: "spam" })).status, 422);
assert.equal(
  (await post({ ...validEmailOnly, elapsedMs: 150 })).status,
  422
);
assert.equal(
  (await post({ ...validEmailOnly, message: "x".repeat(3001) })).status,
  422
);
assert.equal((await post("x".repeat(17000))).status, 413);
assert.equal(
  (await post(validEmailOnly, { origin: "https://other.test" })).status,
  403
);
assert.equal(
  (await post(validEmailOnly, { "content-type": "text/plain" })).status,
  415
);

env.RESEND_API_KEY = "test-only";
let result = await post(validEmailOnly, { origin: "https://example.test" });
assert.equal(result.status, 200);
assert.deepEqual(await result.json(), { ok: true });
assert.equal(
  sent.from,
  "Living Dental Health Website <inquiries@contact.kodecite.com>"
);
assert.equal(sent.replyTo, "test@example.test");
assert.ok(sent.html.includes("&lt;script&gt;private&lt;/script&gt;"));
assert.ok(!sent.html.includes("<script>"));
assert.equal(sent.subject, "New website appointment request");

// Treatment + callback window submission enriches subject & body
sent = undefined;
result = await post(
  {
    ...validPhoneOnly,
    treatment: "sedation-meet-and-greet",
    window: "morning",
    via: "agent",
    elapsedMs: 1800,
  },
  { origin: "https://example.test" }
);
assert.equal(result.status, 200);
assert.match(
  sent.subject,
  /^New website appointment request — Complimentary 15-Minute Meet & Greet/
);
assert.ok(sent.text.includes("Preferred Callback Window:"));
assert.ok(sent.text.includes("Channel: agent handoff"));

// Phone-only submission succeeds without requiring an email address
sent = undefined;
result = await post(validPhoneOnly, { origin: "https://example.test" });
assert.equal(result.status, 200);
assert.deepEqual(await result.json(), { ok: true });
assert.equal(sent.replyTo, undefined);
assert.ok(sent.text.includes("(541) 550-5311"));

for (const outcome of [
  { data: null, error: { message: "Rejected" } },
  { data: null, error: null },
  new Error("Transport failed"),
]) {
  delivery = outcome;
  result = await post(validEmailOnly);
  assert.equal(result.status, 502);
  assert.equal((await result.json()).ok, undefined);
}
console.log(
  "Contact tests passed: email-or-phone validation, size/origin restrictions, missing transport, provider acceptance/failures, HTML escaping. No emails sent."
);
