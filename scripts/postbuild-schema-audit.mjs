#!/usr/bin/env node
// postbuild-schema-audit — verifies the compiled .next/server/app/**/*.html
// output across all 75 prerendered pages (22 static routes + 53 articles).

import fs from "node:fs";
import path from "node:path";

const APP_BUILD_DIR = ".next/server/app";
const CANONICAL_ORIGIN = "https://livingdentalhealth.com";
const ISO_TZ_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

const SHARED_ANCHOR_IDS = new Set([
  `${CANONICAL_ORIGIN}/#business`,
  `${CANONICAL_ORIGIN}/#logo`,
  `${CANONICAL_ORIGIN}/#website`,
  `${CANONICAL_ORIGIN}/#doctor`,
  `${CANONICAL_ORIGIN}/#place-bend`,
  `${CANONICAL_ORIGIN}/#place-deschutes-county`,
  `${CANONICAL_ORIGIN}/#place-central-oregon`,
]);

const WEBPAGE_TYPES = new Set([
  "WebPage",
  "MedicalWebPage",
  "AboutPage",
  "ContactPage",
  "CollectionPage",
]);

const errors = [];
const fail = (msg) => errors.push(msg);

function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtmlFiles(full, out);
    else if (entry.name.endsWith(".html") && !entry.name.startsWith("_not-found")) {
      out.push(full);
    }
  }
  return out.sort();
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&rsquo;|&#x27;|&#39;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&middot;/g, "·")
    .replace(/&#8209;/g, "-")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function normalizeText(str) {
  return decodeHtmlEntities(str)
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function stripTagsToPlainText(html) {
  return normalizeText(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

if (!fs.existsSync(APP_BUILD_DIR)) {
  console.error(`✖ ${APP_BUILD_DIR} not found. Run 'next build' first.`);
  process.exit(1);
}

const htmlFiles = collectHtmlFiles(APP_BUILD_DIR);
if (htmlFiles.length < 75) {
  fail(`Expected >= 75 prerendered HTML pages, found ${htmlFiles.length}`);
}

const globalDefs = new Map(); // id -> { routes: string[], node }
const globalRefs = new Map(); // id -> Set<string>

for (const file of htmlFiles) {
  const rel = path.relative(APP_BUILD_DIR, file);
  const html = fs.readFileSync(file, "utf8");
  const plainDom = stripTagsToPlainText(html);

  // 1. Single <script type="application/ld+json"> block per route
  const scripts = [
    ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  if (scripts.length !== 1) {
    fail(`${rel}: expected 1 JSON-LD <script>, found ${scripts.length}`);
    continue;
  }

  let payload;
  try {
    payload = JSON.parse(scripts[0][1]);
  } catch (err) {
    fail(`${rel}: invalid JSON-LD (${err.message})`);
    continue;
  }

  const graph = payload["@graph"];
  if (!Array.isArray(graph) || graph.length === 0) {
    fail(`${rel}: @graph must be a non-empty array`);
    continue;
  }

  const localDefs = new Map();
  const localRefs = new Set();

  function walkNested(obj, ownerId, isRoot = false) {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      obj.forEach((item) => walkNested(item, ownerId, false));
      return;
    }
    if (!isRoot && obj["@id"]) {
      const keys = Object.keys(obj);
      if (keys.length > 1) {
        fail(
          `${rel}: nested object inside ${ownerId} redeclares inline properties on @id ${obj["@id"]} (${keys.join(", ")}) instead of using a bare {"@id"} pointer`
        );
      }
      localRefs.add(obj["@id"]);
      if (!globalRefs.has(obj["@id"])) globalRefs.set(obj["@id"], new Set());
      globalRefs.get(obj["@id"]).add(`${rel}:${ownerId}`);
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k !== "@id") walkNested(v, ownerId, false);
    }
  }

  for (const node of graph) {
    const id = node["@id"];
    const types = Array.isArray(node["@type"]) ? node["@type"] : [String(node["@type"])];

    if (id && node["@type"]) {
      if (localDefs.has(id)) {
        fail(`${rel}: duplicate @id definition ${id} within page @graph`);
      }
      localDefs.set(id, node);
      if (!globalDefs.has(id)) globalDefs.set(id, { routes: [], node });
      globalDefs.get(id).routes.push(rel);
    }

    walkNested(node, id || types.join("+"), true);

    // Check WebPage about !== mainEntity
    if (types.some((t) => WEBPAGE_TYPES.has(t))) {
      if (node.about?.["@id"] && node.about["@id"] === node.mainEntity?.["@id"]) {
        fail(`${rel}: ${id} sets both about and mainEntity to ${node.about["@id"]}`);
      }
      if (!node.primaryImageOfPage?.url) {
        fail(`${rel}: ${id} missing primaryImageOfPage.url`);
      }
    }

    // Check Service + MedicalProcedure clinical grounding
    if (types.includes("MedicalProcedure")) {
      if (!types.includes("Service")) {
        fail(`${rel}: ${id} must carry ["Service", "MedicalProcedure"]`);
      }
      if (node.provider?.["@id"] !== `${CANONICAL_ORIGIN}/#business`) {
        fail(`${rel}: ${id} provider must point to ${CANONICAL_ORIGIN}/#business`);
      }
      if (!Array.isArray(node.areaServed) || node.areaServed.length < 3) {
        fail(`${rel}: ${id} missing localized areaServed pointers`);
      }
      if ("performer" in node) {
        fail(`${rel}: ${id} carries invalid performer property on MedicalProcedure`);
      }
    }

    // Check #business NAP + contactPoint + raster #logo + DOM parity
    if (id === `${CANONICAL_ORIGIN}/#business`) {
      if (node.legalName !== "Living Dental Health, PLLC") {
        fail(`${rel}: #business.legalName must be "Living Dental Health, PLLC"`);
      }
      if (node.address?.["@type"] !== "PostalAddress") {
        fail(`${rel}: #business.address must be a PostalAddress`);
      }
      const cp = Array.isArray(node.contactPoint) ? node.contactPoint[0] : node.contactPoint;
      if (cp?.["@type"] !== "ContactPoint" || !cp.telephone || !cp.email) {
        fail(`${rel}: #business.contactPoint must include telephone and email`);
      }
      if ("priceRange" in node) {
        fail(`${rel}: #business must not emit ungrounded priceRange`);
      }
      const logoRef = node.logo?.["@id"];
      const logoNode = logoRef ? localDefs.get(logoRef) || graph.find((g) => g["@id"] === logoRef) : null;
      if (
        !logoNode ||
        !/\.(png|jpe?g|webp)$/i.test(String(logoNode.url || "")) ||
        Number(logoNode.width || 0) < 112 ||
        Number(logoNode.height || 0) < 112
      ) {
        fail(`${rel}: #business.logo must resolve to a raster ImageObject >= 112x112`);
      }
      for (const requiredText of [
        "930 SW Yates Dr",
        "Bend",
        "Deschutes County",
        "Central Oregon",
        "(541) 550-5311",
        "info@livingdentalhealth.com",
        "Living Dental Health, PLLC",
        "1700144870",
      ]) {
        if (!plainDom.includes(requiredText)) {
          fail(`${rel}: visible DOM missing NAP/areaServed claim "${requiredText}"`);
        }
      }
      if (rel === "about.html" && !plainDom.includes("1417943010")) {
        fail(`${rel}: visible DOM on /about missing Dr. Engel NPI 1417943010`);
      }
    }

    // Check #doctor clinical grounding
    if (id === `${CANONICAL_ORIGIN}/#doctor`) {
      if (node["@type"] !== "Person") {
        fail(`${rel}: #doctor must have @type "Person"`);
      }
      if (node.worksFor?.["@id"] !== `${CANONICAL_ORIGIN}/#business`) {
        fail(`${rel}: #doctor.worksFor must point to #business`);
      }
      if (JSON.stringify(node.medicalSpecialty || "").includes("Prosthodontics")) {
        fail(`${rel}: #doctor must never claim Prosthodontics specialty`);
      }
    }

    // Check ISO 8601 timestamps & chronology
    if (node.datePublished || node.dateModified) {
      const dp = String(node.datePublished || "");
      const dm = String(node.dateModified || "");
      if (!ISO_TZ_RE.test(dp) || !ISO_TZ_RE.test(dm)) {
        fail(`${rel}: ${id} has non-offset ISO timestamp (dp=${dp}, dm=${dm})`);
      } else if (new Date(dm) < new Date(dp)) {
        fail(`${rel}: ${id} dateModified (${dm}) < datePublished (${dp})`);
      }
    }

    // Check word-for-word FAQPage DOM parity
    if (types.includes("FAQPage")) {
      for (const q of node.mainEntity ?? []) {
        const qNorm = normalizeText(String(q.name || ""));
        const aNorm = normalizeText(String(q.acceptedAnswer?.text || ""));
        if (!qNorm || !plainDom.includes(qNorm)) {
          fail(`${rel}: FAQ question missing from visible DOM: "${q.name}"`);
        }
        if (!aNorm || !plainDom.includes(aNorm)) {
          fail(`${rel}: FAQ answer missing from visible DOM for "${q.name}"`);
        }
      }
    }

    // Check BreadcrumbList DOM parity
    if (types.includes("BreadcrumbList")) {
      const navMatch = /<nav[^>]+aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/i.exec(html);
      if (!navMatch) {
        fail(`${rel}: emits BreadcrumbList in JSON-LD but lacks <nav aria-label="Breadcrumb"> in DOM`);
      } else {
        const navPlain = stripTagsToPlainText(navMatch[1]);
        for (const item of node.itemListElement ?? []) {
          const itemName = normalizeText(String(item.name || ""));
          if (!navPlain.includes(itemName)) {
            fail(`${rel}: BreadcrumbList item "${item.name}" missing from visible Breadcrumb nav ("${navPlain}")`);
          }
          const itemUrl = String(item.item || "");
          if (item.position === 1 && itemUrl !== CANONICAL_ORIGIN) {
            fail(`${rel}: BreadcrumbList root item must be ${CANONICAL_ORIGIN} (got ${itemUrl})`);
          }
          if (item.position > 1 && (!itemUrl.startsWith(`${CANONICAL_ORIGIN}/`) || itemUrl.endsWith("/"))) {
            fail(`${rel}: BreadcrumbList interior item has trailing slash or wrong host (${itemUrl})`);
          }
        }
      }
    }
  }

  // Local anchor resolution check (every page resolves #business, #logo, #website, #place-*, and #doctor when referenced)
  for (const reqAnchor of [
    `${CANONICAL_ORIGIN}/#business`,
    `${CANONICAL_ORIGIN}/#logo`,
    `${CANONICAL_ORIGIN}/#website`,
  ]) {
    if (!localDefs.has(reqAnchor)) {
      fail(`${rel}: missing local anchor definition ${reqAnchor}`);
    }
  }
  if (localRefs.has(`${CANONICAL_ORIGIN}/#doctor`) && !localDefs.has(`${CANONICAL_ORIGIN}/#doctor`)) {
    fail(`${rel}: references #doctor without defining #doctor in local @graph`);
  }

  // Canonical URL, og:url, WebPage.url, and og:image vs primaryImageOfPage parity
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1];
  const ogUrl = html.match(/<meta[^>]+property="og:url"[^>]+content="([^"]+)"/i)?.[1];
  const ogImage = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1];
  const webPage = graph.find((n) => {
    const t = Array.isArray(n["@type"]) ? n["@type"] : [String(n["@type"])];
    return t.some((x) => WEBPAGE_TYPES.has(x));
  });

  if (!canonical || !ogUrl || !webPage?.url) {
    fail(`${rel}: missing canonical (${canonical}), og:url (${ogUrl}), or WebPage.url (${webPage?.url})`);
  } else {
    if (canonical !== ogUrl || canonical !== webPage.url) {
      fail(`${rel}: URL mismatch (canonical=${canonical}, og:url=${ogUrl}, WebPage.url=${webPage.url})`);
    }
    const isHome = rel === "index.html";
    if (isHome && canonical !== CANONICAL_ORIGIN) {
      fail(`${rel}: homepage canonical must be ${CANONICAL_ORIGIN} (got ${canonical})`);
    }
    if (!isHome && (!canonical.startsWith(`${CANONICAL_ORIGIN}/`) || canonical.endsWith("/"))) {
      fail(`${rel}: interior canonical must be bare-apex without trailing slash (got ${canonical})`);
    }
  }

  if (!ogImage || ogImage !== webPage?.primaryImageOfPage?.url) {
    fail(
      `${rel}: og:image (${ogImage}) does not match WebPage.primaryImageOfPage.url (${webPage?.primaryImageOfPage?.url})`
    );
  }
}

// Cross-route checks across the full 75-page built graph:
// 1. Non-anchor @ids must be defined on at most ONE route
for (const [id, info] of globalDefs) {
  if (!SHARED_ANCHOR_IDS.has(id) && info.routes.length > 1) {
    fail(`CROSS-ROUTE DUPLICATE @id: ${id} emitted on ${info.routes.length} routes (${info.routes.join(", ")})`);
  }
}

// 2. Zero dangling @id references site-wide
for (const [refId, sources] of globalRefs) {
  if (!globalDefs.has(refId)) {
    fail(`DANGLING @id IN BUILT HTML: ${refId} referenced by ${[...sources].slice(0, 3).join(", ")}`);
  }
}

// 3. Zero orphaned Person, Service/MedicalProcedure, Place, Blog, or ImageObject nodes
for (const [id, info] of globalDefs) {
  const types = Array.isArray(info.node["@type"]) ? info.node["@type"] : [String(info.node["@type"])];
  const mustBeReferenced = types.some((t) =>
    ["Person", "Service", "MedicalProcedure", "City", "AdministrativeArea", "Blog", "ImageObject"].includes(t)
  );
  if (mustBeReferenced && (!globalRefs.has(id) || globalRefs.get(id).size === 0)) {
    fail(`ORPHANED ENTITY: ${id} (${types.join("+")}) has 0 incoming @id references across all built pages`);
  }
}

if (errors.length > 0) {
  console.error(`\n✖ postbuild-schema-audit FAILED (${errors.length} issue(s)):\n`);
  for (const e of errors) console.error("  • " + e);
  process.exit(1);
}

console.log(
  `✓ postbuild-schema-audit passed — ${htmlFiles.length} prerendered HTML pages, ${globalDefs.size} unique @id entities, 1 JSON-LD script/page, 0 collisions, 0 orphans, 100% DOM/FAQ/Breadcrumb/URL/OG/Timestamp parity.`
);
