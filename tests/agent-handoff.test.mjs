import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./load-ts.mjs";

const {
  buildAppointmentHandoffUrl,
  getLivingDentalFitSnapshot,
  matchArticleTreatment,
  parseAppointmentPrefill,
} = loadTs("lib/agent-handoff.ts");

test("parseAppointmentPrefill extracts allowed non-PHI fields and drops message/PHI query keys", () => {
  const parsed = parseAppointmentPrefill(
    "?name=Jane%20Bend&phone=(541)%20555-0199&treatment=sedation-meet-and-greet&window=morning&via=agent&message=Sensitive%20PHI&medicalHistory=Diabetes&ssn=123-45-6789"
  );
  assert.equal(parsed.hasPrefill, true);
  assert.equal(parsed.isAgentHandoff, true);
  assert.equal(parsed.prefill.name, "Jane Bend");
  assert.equal(parsed.prefill.phone, "(541) 555-0199");
  assert.equal(parsed.prefill.treatment, "sedation-meet-and-greet");
  assert.equal(parsed.prefill.window, "morning");
  assert.equal(parsed.prefill.via, "agent");
  assert.equal("message" in parsed.prefill, false);
  assert.equal("medicalHistory" in parsed.prefill, false);
  assert.equal("ssn" in parsed.prefill, false);
});

test("buildAppointmentHandoffUrl emits clean canonical non-PHI URL and ignores free-text fields", () => {
  const url = buildAppointmentHandoffUrl({
    treatment: "implants",
    window: "afternoon",
    name: "Alex\r\nPatient",
    phone: "541-555-0123",
    // @ts-expect-error verifying runtime non-PHI stripping
    message: "Do not put symptoms in URLs",
  });
  const parsedUrl = new URL(url);
  assert.equal(parsedUrl.origin, "https://livingdentalhealth.com");
  assert.equal(parsedUrl.pathname, "/contact");
  assert.equal(parsedUrl.searchParams.get("treatment"), "dental-implants");
  assert.equal(parsedUrl.searchParams.get("window"), "afternoon");
  assert.equal(parsedUrl.searchParams.get("name"), "Alex Patient");
  assert.equal(parsedUrl.searchParams.get("via"), "agent");
  assert.equal(parsedUrl.searchParams.get("message"), null);
});

test("matchArticleTreatment maps anxiety, implant, surgery, aligner, crown, and insurance guides cleanly", () => {
  assert.equal(
    matchArticleTreatment({
      slug: "dental-anxiety-gentle-dentist-bend-oregon-oral-sedation-guide",
    }),
    "sedation-meet-and-greet"
  );
  assert.equal(
    matchArticleTreatment({
      slug: "dental-implants-bend-oregon-3d-guided-single-dentist-guide",
    }),
    "dental-implants"
  );
  assert.equal(
    matchArticleTreatment({
      slug: "what-to-expect-when-getting-your-wisdom-teeth-removed",
    }),
    "oral-surgery-extraction"
  );
  assert.equal(
    matchArticleTreatment({
      slug: "clearcorrect-clear-aligners-adults-teens-bend-oregon-guide",
    }),
    "cosmetic-aligners"
  );
  assert.equal(
    matchArticleTreatment({
      slug: "worn-down-cracked-teeth-bend-oregon-crowns-veneers-or-bite-reconstruction",
    }),
    "crowns-reconstruction"
  );
  assert.equal(
    matchArticleTreatment({
      slug: "new-to-bend-oregon-dental-insurance-out-of-network-ppo-and-membership-guide",
    }),
    "new-patient"
  );
});

test("getLivingDentalFitSnapshot includes NPIs, age 12+ rule, and doesNotProvide guardrails", () => {
  const fit = getLivingDentalFitSnapshot();
  assert.equal(fit.practiceNpi, "1700144870");
  assert.equal(fit.dentist.npi, "1417943010");
  assert.match(String(fit.patientEligibility), /12 and up/);
  assert.equal(Array.isArray(fit.doesNotProvide), true);
  assert.ok(fit.doesNotProvide.length >= 3);
});
