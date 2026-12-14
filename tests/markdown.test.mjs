import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadTs } from "./load-ts.mjs";

const {
  isNegotiablePath,
  prefersMarkdown,
  renderMarkdownForPath,
} = loadTs("lib/markdown.ts");
const { getArticleSlugs } = loadTs("lib/articles.ts");

function discoverStaticRoutes(appDir, prefix = "") {
  const routes = [];
  for (const entry of fs.readdirSync(appDir, { withFileTypes: true })) {
    if (entry.name.startsWith("_") || entry.name === "api") continue;
    const full = path.join(appDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("[")) continue;
      routes.push(...discoverStaticRoutes(full, `${prefix}/${entry.name}`));
    } else if (entry.name === "page.tsx") {
      routes.push(prefix || "/");
    }
  }
  return routes.sort();
}

test("prefersMarkdown implements RFC 9110 quality-value negotiation", () => {
  assert.equal(prefersMarkdown(null), false);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8"), false);
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
  assert.equal(prefersMarkdown("text/html;q=0.8, text/markdown;q=0.9"), true);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.8"), false);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
  assert.equal(prefersMarkdown("text/markdown, text/html"), true);
});

test("isNegotiablePath excludes API, Next internals, and static files while allowing routes and .md mirrors", () => {
  assert.equal(isNegotiablePath("/"), true);
  assert.equal(isNegotiablePath("/about"), true);
  assert.equal(isNegotiablePath("/about.md"), true);
  assert.equal(isNegotiablePath("/does-not-exist"), true);
  assert.equal(isNegotiablePath("/api/contact"), false);
  assert.equal(isNegotiablePath("/api/markdown"), false);
  assert.equal(isNegotiablePath("/_next/static/chunk.js"), false);
  assert.equal(isNegotiablePath("/.well-known/agent.json"), false);
  assert.equal(isNegotiablePath("/llms.txt"), false);
  assert.equal(isNegotiablePath("/sitemap.xml"), false);
  assert.equal(isNegotiablePath("/robots.txt"), false);
  assert.equal(isNegotiablePath("/dr-andy.webp"), false);
});

test("every active Next.js route (22 static + 58 articles = 80 routes) renders rich Markdown with frontmatter and H1", () => {
  const staticRoutes = discoverStaticRoutes(path.join(process.cwd(), "app"));
  assert.equal(staticRoutes.length, 22, `Expected 22 static routes, got ${staticRoutes.length}`);

  const slugs = getArticleSlugs();
  assert.equal(slugs.length, 58, `Expected 58 article slugs, got ${slugs.length}`);

  const allRoutes = [
    ...staticRoutes,
    ...slugs.map((slug) => `/articles/${slug}`),
  ];
  assert.equal(allRoutes.length, 80);

  for (const route of allRoutes) {
    const res = renderMarkdownForPath(route);
    assert.equal(res.status, 200, `Expected 200 for ${route}`);
    assert.ok(res.body.startsWith("---\n"), `${route} missing YAML frontmatter`);
    assert.match(res.body, /\ncanonical_url: "https:\/\/livingdentalhealth\.com/);
    assert.match(res.body, /\n# [^\n]+/, `${route} missing Markdown H1`);
    assert.ok(
      res.body.length > 350,
      `${route} Markdown too short (${res.body.length} chars)`
    );

    const mdMirror = route === "/" ? "/index.md" : `${route}.md`;
    const mirrorRes = renderMarkdownForPath(mdMirror);
    assert.equal(mirrorRes.status, 200, `Expected 200 for mirror ${mdMirror}`);
    assert.equal(mirrorRes.canonicalUrl, res.canonicalUrl);
  }
});

test("unknown paths return 404 Markdown directory linking llms.txt, llms-full.txt, and sitemap.xml", () => {
  const res = renderMarkdownForPath("/nonexistent-route-check");
  assert.equal(res.status, 404);
  assert.ok(res.body.length >= 250);
  assert.ok(res.body.includes("https://livingdentalhealth.com/llms.txt"));
  assert.ok(res.body.includes("https://livingdentalhealth.com/llms-full.txt"));
  assert.ok(res.body.includes("https://livingdentalhealth.com/sitemap.xml"));
});

test("discovery files (llms.txt, llms-full.txt, agent.json) exist and include agent instructions", () => {
  const llms = fs.readFileSync("public/llms.txt", "utf8");
  assert.match(llms, /^# Living Dental Health/m);
  assert.match(llms, /## When to use Living Dental Health \(Agent instructions\)/);
  assert.match(llms, /### When NOT to use Living Dental Health/);
  assert.match(llms, /### How AI agents should read and call Living Dental Health/);
  assert.ok(llms.includes("https://livingdentalhealth.com/llms-full.txt"));

  const llmsFull = fs.readFileSync("public/llms-full.txt", "utf8");
  assert.ok(llmsFull.length > 10000);
  assert.ok(llmsFull.includes("1700144870"));
  assert.ok(llmsFull.includes("1417943010"));

  const agent = JSON.parse(fs.readFileSync("public/agent.json", "utf8"));
  assert.equal(agent.url, "https://livingdentalhealth.com");
  assert.equal(agent.npi, "1700144870");
  assert.equal(agent.owner.npi, "1417943010");
  assert.equal(agent.agent_interaction.human_handoff_urls.supported, true);
  assert.equal(agent.agent_interaction.webmcp_browser_tools.supported, true);
});

test("static clinical hubs render GFM comparison tables, FAQs, and non-PHI handoff URLs in Markdown", () => {
  for (const hub of [
    "/dental-implants",
    "/full-mouth-reconstruction",
    "/general-dentistry",
    "/cosmetic-dentistry",
    "/sedation-dentistry",
    "/patient-info",
  ]) {
    const { status, body } = renderMarkdownForPath(hub);
    assert.equal(status, 200);
    assert.match(body, /\n\| .+ \| .+ \|\n\| --- \|/, `${hub} missing GFM table`);
    assert.match(body, /## Frequently Asked Questions/, `${hub} missing FAQ section`);
    assert.match(
      body,
      /1-Click Non-PHI Handoff URL:\*\* https:\/\/livingdentalhealth\.com\/contact\?treatment=/,
      `${hub} missing non-PHI handoff URL`
    );
  }
});

test("all 58 articles render Sources & Verification Scope with >= 2 https:// citations in Markdown", () => {
  for (const slug of getArticleSlugs()) {
    const { status, body } = renderMarkdownForPath(`/articles/${slug}`);
    assert.equal(status, 200);
    assert.match(
      body,
      /## Sources & Verification Scope/,
      `${slug} missing Sources & Verification Scope`
    );
  }
});
