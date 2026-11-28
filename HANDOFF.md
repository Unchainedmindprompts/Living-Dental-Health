# Living Dental Health — Client Handoff Guide

You own this website, repository, domain, and content outright with no vendor lock-in.

## 1. Where Core Practice Facts Live

- **`lib/business.ts` (Single Source of Truth):** Street address (`930 SW Yates Dr, Bend, OR 97702`), phone (`(541) 550-5311`), email (`info@livingdentalhealth.com`), office hours (`Tue–Fri, 8:00 AM–5:00 PM`), Dr. Andrew W. Engel's credentials and NPI (`1417943010`), Practice NPI (`1700144870`), CommunityVotes awards, Google review summary, and core service summaries. Updating a fact here automatically updates the site footer, Schema.org JSON-LD graph (`lib/schema.ts`), and AI Markdown endpoints (`lib/markdown.ts`).
- **`public/llms.txt`, `public/llms-full.txt`, and `public/agent.json`:** Static AI discovery summaries served to search engines and AI assistants (`/.well-known/agent.json` rewrites to `/agent.json`). Keep these aligned whenever hours, phone, or core services change.

## 2. How to Add or Edit Articles & Treatments

- **Articles (`content/articles/*.md`):** Each Markdown file has YAML frontmatter (`title`, `datePublished`, `dateModified`, `excerpt`, `featuredImage`, and optional `faq`, `citations`, `about`, `mentions`). Adding or editing a `.md` file automatically updates `/articles`, `/articles/[slug]`, `/sitemap.xml`, JSON-LD `BlogPosting` / `FAQPage` schema, and `Accept: text/markdown` responses. Use UTC ISO 8601 dates (`YYYY-MM-DDT12:00:00Z`).
- **Treatment & Practice Pages (`app/**/page.tsx`):** Next.js 14 App Router server components paired with route-specific Schema.org `@graph` exports in `lib/schema.ts` and Markdown mirrors in `lib/markdown.ts`.

## 3. Environment Variables (Vercel Project Settings)

Configure these in **Vercel → Project → Settings → Environment Variables**:

- `RESEND_API_KEY` *(required for online contact form delivery)* — API key from your Resend account.
- `CONTACT_FROM_EMAIL` *(optional)* — Verified sender address (defaults to `Living Dental Health <noreply@livingdentalhealth.com>`).
- `CONTACT_TO_EMAIL` *(optional)* — Practice recipient inbox (defaults to `info@livingdentalhealth.com`).
- `NEXT_PUBLIC_GA_ID` *(optional)* — Google Analytics 4 Measurement ID (`G-...`), if analytics tracking is desired.

## 4. Local Development, Tests & Deployment

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server at http://localhost:3000
npm test             # Run schema, Markdown negotiation, and contact-form tests
npx tsc --noEmit     # Run strict TypeScript check
npm run build        # Run schema-guard + Next.js production build + postbuild HTML/JSON-LD audit
```

Pushing to the production branch in GitHub automatically builds and deploys to Vercel (`https://livingdentalhealth.com`). If `npm test` or `npm run build` fails, Vercel blocks the deploy so broken schema or links never reach patients.
