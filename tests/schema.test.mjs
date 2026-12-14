import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./load-ts.mjs";

const { BUSINESS } = loadTs("lib/business.ts");
const schema = loadTs("lib/schema.ts");

test("BUSINESS single source of truth holds verified Living Dental Health facts", () => {
  assert.equal(BUSINESS.origin, "https://livingdentalhealth.com");
  assert.equal(BUSINESS.legalName, "Living Dental Health, PLLC");
  assert.equal(BUSINESS.address.streetAddress, "930 SW Yates Dr");
  assert.equal(BUSINESS.address.postalCode, "97702");
  assert.ok(!BUSINESS.address.formatted.includes("Suite"));
  assert.equal(BUSINESS.phoneE164, "+1-541-550-5311");
  assert.equal(BUSINESS.npi, "1700144870");
  assert.equal(BUSINESS.doctor.name, "Andrew W. Engel DMD");
  assert.equal(BUSINESS.doctor.npi, "1417943010");
});

test("serializeJsonLd escapes '<' and strips empty/placeholder fields", () => {
  const out = schema.serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "Thing",
    name: "Safe </script><script>alert(1)</script>",
    empty: "",
    placeholder: "TODO_PLACEHOLDER",
  });
  assert.ok(!out.includes("</script>"));
  assert.ok(out.includes("\\u003c/script>"));
  const parsed = JSON.parse(out);
  assert.equal(parsed.empty, undefined);
  assert.equal(parsed.placeholder, undefined);
});

test("toUtcIso8601 normalizes dates to YYYY-MM-DDT12:00:00Z", () => {
  assert.equal(schema.toUtcIso8601("2026-04-12"), "2026-04-12T12:00:00Z");
  assert.equal(
    schema.toUtcIso8601("2024-07-10T12:00:00-07:00"),
    "2024-07-10T12:00:00Z"
  );
});

test("#business carries PostalAddress + ContactPoint and omits priceRange", () => {
  const graph = schema.homeSchema["@graph"];
  const biz = graph.find(
    (n) => n["@id"] === "https://livingdentalhealth.com/#business"
  );
  assert.ok(biz, "#business node missing");
  assert.deepEqual(biz["@type"], ["Dentist", "MedicalBusiness"]);
  assert.equal(biz.address["@type"], "PostalAddress");
  assert.equal(biz.address.streetAddress, "930 SW Yates Dr");
  const cp = Array.isArray(biz.contactPoint) ? biz.contactPoint[0] : biz.contactPoint;
  assert.equal(cp["@type"], "ContactPoint");
  assert.equal(cp.telephone, "+1-541-550-5311");
  assert.equal(cp.email, "info@livingdentalhealth.com");
  assert.equal("priceRange" in biz, false);

  const doc = graph.find(
    (n) => n["@id"] === "https://livingdentalhealth.com/#doctor"
  );
  assert.ok(doc, "#doctor node missing");
  assert.equal(doc["@type"], "Person");
  assert.equal(doc.identifier.value, "1417943010");
});

test("contactPageSchema emits uniform canonical #business without unrendered awards or catalog", () => {
  const homeBiz = schema.homeSchema["@graph"].find(
    (n) => n["@id"] === "https://livingdentalhealth.com/#business"
  );
  const graph = schema.contactPageSchema["@graph"];
  const biz = graph.find(
    (n) => n["@id"] === "https://livingdentalhealth.com/#business"
  );
  assert.ok(biz);
  assert.deepEqual(biz, homeBiz);
  assert.equal("award" in biz, false);
  assert.equal("hasOfferCatalog" in biz, false);
  const cp = Array.isArray(biz.contactPoint) ? biz.contactPoint[0] : biz.contactPoint;
  assert.equal(cp["@type"], "ContactPoint");

  const logo = graph.find(
    (n) => n["@id"] === "https://livingdentalhealth.com/#logo"
  );
  assert.equal(logo.url, "https://livingdentalhealth.com/logo.png");
});

test("every exported page @graph has unique @ids and no inline @id redeclarations", () => {
  const pageSchemas = [
    schema.homeSchema,
    schema.aboutPageSchema,
    schema.teamPageSchema,
    schema.contactPageSchema,
    schema.privacyPageSchema,
    schema.accessibilityPageSchema,
    schema.generalDentistryPageSchema,
    schema.cosmeticDentistryPageSchema,
    schema.whiteningPageSchema,
    schema.alignersPageSchema,
    schema.implantsSurgeryPageSchema,
    schema.dentalImplantsPageSchema,
    schema.boneGraftingPageSchema,
    schema.wisdomTeethPageSchema,
    schema.dentalExtractionsPageSchema,
    schema.fullMouthReconstructionPageSchema,
    schema.sedationDentistryPageSchema,
    schema.oralCancerScreeningPageSchema,
    schema.patientInfoPageSchema,
    schema.postOpPageSchema,
    schema.beforeAndAfterPageSchema,
    schema.articlesPageSchema,
    schema.articlePostSchema({
      slug: "sample-article",
      title: "Sample Article",
      excerpt: "Sample excerpt.",
      datePublished: "2025-01-15T12:00:00Z",
      dateModified: "2026-04-12T12:00:00Z",
      featuredImage: "/hero-couple-enhanced.jpg",
      faq: [{ q: "Sample Q?", a: "Sample A." }],
    }),
  ];

  for (const pageGraph of pageSchemas) {
    const cleaned = JSON.parse(schema.serializeJsonLd(pageGraph));
    assert.equal(cleaned["@context"], "https://schema.org");
    const seen = new Set();
    for (const node of cleaned["@graph"]) {
      if (node["@id"]) {
        assert.equal(
          seen.has(node["@id"]),
          false,
          `Duplicate @id ${node["@id"]}`
        );
        seen.add(node["@id"]);
      }
    }
  }
});
