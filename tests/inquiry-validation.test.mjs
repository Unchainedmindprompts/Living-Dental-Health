import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./load-ts.mjs";

const { toInquiryProblemJson, validateInquiry } = loadTs(
  "lib/inquiry-validation.ts"
);

test("accepts name + valid phone without requiring email", () => {
  const res = validateInquiry({
    name: "  Alex Patient  ",
    phone: "(541) 550-5311",
    email: "",
    message: "Looking for a cleaning next month.",
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.name, "Alex Patient");
  assert.equal(res.data.phone, "(541) 550-5311");
  assert.equal(res.data.email, "");
});

test("accepts name + valid email without requiring phone", () => {
  const res = validateInquiry({
    name: "Alex Patient",
    email: "alex@example.com",
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.email, "alex@example.com");
  assert.equal(res.data.phone, "");
});

test("rejects missing name or missing both contact methods", () => {
  const noName = validateInquiry({ name: "   ", phone: "541-550-5311" });
  assert.equal(noName.ok, false);
  assert.equal(noName.status, 422);

  const noContact = validateInquiry({ name: "Alex Patient" });
  assert.equal(noContact.ok, false);
  assert.equal(noContact.status, 422);
});

test("rejects malformed email, short phone, honeypot, CRLF, and non-object inputs", () => {
  assert.equal(validateInquiry(null).status, 400);
  assert.equal(validateInquiry([]).status, 400);
  assert.equal(
    validateInquiry({ name: "Alex", email: "not-an-email" }).ok,
    false
  );
  assert.equal(
    validateInquiry({ name: "Alex", phone: "12345" }).ok,
    false
  );
  assert.equal(
    validateInquiry({
      name: "Alex",
      email: "alex@example.com",
      website: "https://spam.example",
    }).ok,
    false
  );
  assert.equal(
    validateInquiry({
      name: "Alex\r\nBcc: attacker@example.com",
      email: "alex@example.com",
    }).ok,
    false
  );
});

test("supports treatment enum, backward-compatible reason alias, callback window, and elapsedMs bot timer", () => {
  const ok = validateInquiry({
    name: "Jane Bend",
    phone: "(541) 550-5311",
    treatment: "sedation-meet-and-greet",
    window: "morning",
    via: "agent",
    elapsedMs: 1400,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.treatment, "sedation-meet-and-greet");
  assert.match(ok.data.topicLabel, /15-Minute Meet & Greet/);
  assert.equal(ok.data.window, "morning");
  assert.equal(ok.data.via, "agent");

  const reasonAlias = validateInquiry({
    name: "Jane Bend",
    email: "jane@example.com",
    reason: "New patient cleaning next month",
  });
  assert.equal(reasonAlias.ok, true);
  assert.equal(reasonAlias.data.topicLabel, "New patient cleaning next month");

  const tooFast = validateInquiry({
    name: "Fast Bot",
    email: "bot@example.com",
    elapsedMs: 120,
  });
  assert.equal(tooFast.ok, false);
  assert.equal(tooFast.status, 422);
  assert.equal(tooFast.field, "elapsedMs");

  const problem = toInquiryProblemJson(422, tooFast.error, tooFast.field);
  assert.equal(
    problem.type,
    "https://livingdentalhealth.com/problems/validation-error"
  );
  assert.equal(problem.status, 422);
  assert.equal(problem.detail, tooFast.error);
  assert.equal(problem.error, tooFast.error);
  assert.equal(problem.field, "elapsedMs");
});
