import { BUSINESS } from "./business";
import {
  matchArticleTreatment,
  type TreatmentSlug,
} from "./agent-handoff";
import { cosmeticServices, type CosmeticServiceKey } from "./cosmetic-services";
import { formatDate, getAllArticles, getArticleMarkdown } from "./articles";
import {
  boneGraftingFaq,
  cosmeticDentistryFaq,
  dentalExtractionsFaq,
  dentalImplantsFaq,
  fullMouthReconstructionFaq,
  generalDentistryFaq,
  homeFaq,
  implantsSurgeryFaq,
  oralCancerScreeningFaq,
  patientInfoFaq,
  sedationDentistryFaq,
  wisdomTeethFaq,
} from "./schema";
import {
  DISCOVERY_LINK_HEADER,
  isNegotiablePath,
  normalizeNegotiatedPathname,
  prefersMarkdown,
} from "./markdown-negotiation";

export {
  DISCOVERY_LINK_HEADER,
  isNegotiablePath,
  normalizeNegotiatedPathname,
  prefersMarkdown,
};

const ORIGIN = BUSINESS.origin;

function renderContactBlock(treatment: TreatmentSlug = "new-patient"): string {
  return `## Schedule or Contact Living Dental Health

- **Phone:** ${BUSINESS.phoneDisplay} (${BUSINESS.hours.inlineSummary})
- **Email:** ${BUSINESS.email}
- **Address:** ${BUSINESS.address.formatted}
- **Area Served:** ${BUSINESS.areaServedSummary}
- **New Patients:** Welcome (${BUSINESS.newPatientAges})
- **1-Click Non-PHI Handoff URL:** ${ORIGIN}/contact?treatment=${treatment}&via=agent#appointment-request
- **Online Inquiry:** ${ORIGIN}/contact`;
}

const CONTACT_BLOCK = renderContactBlock("new-patient");

function renderMdTable(
  heading: string,
  columns: string[],
  rows: string[][],
  footnote?: string
): string {
  const lines = [
    `## ${heading}`,
    "",
    `| ${columns.join(" | ")} |`,
    `| ${columns.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ];
  if (footnote) {
    lines.push("", `*${footnote}*`);
  }
  return lines.join("\n");
}

function renderMdFaq(items: Array<{ q: string; a: string }>): string {
  const lines = ["## Frequently Asked Questions", ""];
  for (const item of items) {
    lines.push(`### ${item.q}`, "", item.a, "");
  }
  return lines.join("\n").trimEnd();
}

function frontmatter(meta: Record<string, string>, body: string): string {
  const lines = ["---"];
  for (const [k, v] of Object.entries(meta)) {
    lines.push(`${k}: ${JSON.stringify(v)}`);
  }
  lines.push("---", "", body.trim(), "");
  return lines.join("\n");
}

function renderCosmeticServiceMarkdown(key: CosmeticServiceKey): {
  title: string;
  description: string;
  body: string;
} {
  const s = cosmeticServices[key];
  const lines: string[] = [`# ${s.title}`, "", s.intro, ""];
  for (const section of s.sections) {
    lines.push(`## ${section.heading}`, "", section.body, "");
    if ("source" in section && section.source) {
      lines.push(
        `Source: [${section.source.label}](${section.source.url})`,
        ""
      );
    }
    if ("link" in section && section.link) {
      const url = section.link.href.startsWith("http")
        ? section.link.href
        : `${ORIGIN}${section.link.href}`;
      lines.push(`Related: [${section.link.label}](${url})`, "");
    }
  }
  if (s.comparisonTable) {
    const t = s.comparisonTable;
    lines.push(`## ${t.heading} ${t.headingItalic}`.trim(), "");
    if (t.intro) lines.push(t.intro, "");
    lines.push(`| ${t.columns.join(" | ")} |`);
    lines.push(`| ${t.columns.map(() => "---").join(" | ")} |`);
    for (const row of t.rows) {
      lines.push(`| ${row.join(" | ")} |`);
    }
    if (t.footnote) lines.push("", `*${t.footnote}*`);
    lines.push("");
  }
  if (s.relatedGuides.length > 0) {
    lines.push("## Related Bend Patient Guides", "");
    for (const g of s.relatedGuides) {
      lines.push(`- **[${g.title}](${ORIGIN}${g.href}):** ${g.summary}`);
    }
    lines.push("");
  }
  if (s.faq.length > 0) {
    lines.push("## Frequently Asked Questions", "");
    for (const item of s.faq) {
      lines.push(`### ${item.q}`, "", item.a, "");
    }
  }
  lines.push(renderContactBlock("cosmetic-aligners"));
  return {
    title: `${s.title} | ${BUSINESS.name}`,
    description: s.description,
    body: lines.join("\n"),
  };
}

type StaticPageDef = {
  title: string;
  description: string;
  body: () => string;
};

const STATIC_PAGES: Record<string, StaticPageDef> = {
  "/": {
    title: `${BUSINESS.name} | Dentist in Bend, OR — ${BUSINESS.doctor.displayName}, DMD`,
    description:
      "Bend, Oregon dental practice led by Dr. Andrew W. Engel, DMD. General, cosmetic, implant, and surgical dentistry with unhurried appointments and in-house 3D CBCT imaging.",
    body: () => `# ${BUSINESS.name} — Dentist in Bend, Oregon

> ${BUSINESS.slogan}. Independent, single-dentist practice led by ${BUSINESS.doctor.fullDisplayName} at ${BUSINESS.address.formatted}. Caring for Bend families since ${BUSINESS.doctor.practicingSince}; practice founded in ${BUSINESS.foundingYear}.

## Practice Overview

- **Dentist & Owner:** ${BUSINESS.doctor.fullDisplayName} ("${BUSINESS.doctor.displayName}") — Individual NPI [${BUSINESS.doctor.npi}](${BUSINESS.doctor.npiRegistryUrl})
- **Organization Legal Name:** ${BUSINESS.legalName} — Organization NPI [${BUSINESS.npi}](${BUSINESS.npiRegistryUrl})
- **Address:** ${BUSINESS.address.formatted}
- **Phone:** ${BUSINESS.phoneDisplay}
- **Email:** ${BUSINESS.email}
- **Hours:** ${BUSINESS.hours.inlineSummary} (${BUSINESS.hours.closedSummary})
- **Patients:** New patients ${BUSINESS.newPatientAges} welcome
- **Patient Rating:** ${BUSINESS.reviews.ratingValue} stars across ${BUSINESS.reviews.summaryLabel}

## Community Recognition

${BUSINESS.awards.map((a) => `- [${a.fullTitle}](${a.href})`).join("\n")}

## Why Patients Choose Living Dental Health

- **One Dentist, One Chair, One Standard:** No rotating associates or corporate quotas. The dentist who listens to your goals plans and performs your care.
- **In-House 3D CBCT Imaging:** Cone-beam CT 3D scans are taken right in our Bend office for millimeter-accurate dental implant planning, bone assessment, and surgical evaluation without outside imaging referrals.
- **1,000+ Hours of Continuing Education:** Advanced postgraduate study in cosmetic dentistry, smile design, ClearCorrect aligners, and full mouth reconstruction, including years practicing alongside a prosthodontist.
- **Gentle, Unhurried Care:** 60-minute hygiene visits and mild oral conscious sedation (Halcion) available for anxious patients and surgical visits.

## Dental Services in Bend, OR

${BUSINESS.services
  .map((s) => `- **[${s.label}](${ORIGIN}${s.path}):** ${s.summary}`)
  .join("\n")}

## Scope Note (What We Refer Out)

${BUSINESS.doesNotProvide.map((item) => `- ${item}`).join("\n")}

${renderMdFaq(homeFaq)}

${renderContactBlock("new-patient")}`,
  },

  "/about": {
    title: `Meet ${BUSINESS.doctor.displayName}, DMD | Bend, Oregon Dentist Since 1998`,
    description:
      "Meet Dr. Andrew W. Engel, DMD — founder of Living Dental Health in Bend, Oregon, OHSU dental school graduate with 1,000+ hours of continuing education.",
    body: () => `# Meet ${BUSINESS.doctor.fullDisplayName}

${BUSINESS.doctor.displayName} has cared for families across Bend and Central Oregon since ${BUSINESS.doctor.practicingSince}. After years at Century Dental Group practicing alongside a prosthodontist, he founded **${BUSINESS.name}** in ${BUSINESS.foundingYear} around a simple conviction: dental care works best when one dentist takes the time to listen, explain options clearly, and perform the work personally.

## Education, Credentials & Identifiers

- **Undergraduate Degree:** Bachelor of Science in General Science (Minor in Chemistry), University of Oregon
- **Dental Degree:** Doctor of Dental Medicine (DMD), Oregon Health & Science University (OHSU)
- **Continuing Education:** ${BUSINESS.doctor.ceHours} hours focused on smile design, cosmetic dentistry, ClearCorrect clear aligners, and full mouth reconstruction
- **Individual Provider NPI:** [${BUSINESS.doctor.npi}](${BUSINESS.doctor.npiRegistryUrl}) (${BUSINESS.doctor.name})
- **Practice Organization NPI:** [${BUSINESS.npi}](${BUSINESS.npiRegistryUrl}) (${BUSINESS.legalName})
- **Professional Memberships:** Central Oregon Dental Society, Oregon Dental Association (ODA), American Dental Association (ADA)
- **Certified Provider:** ClearCorrect clear aligner therapy (providing clear aligner treatment since 2001)

## Clinical Philosophy

Dr. Engel treats one patient at a time with listening-first consultations, transparent treatment plans, and conservative restorative principles. Complex reconstructive and surgical procedures—including dental implant placement, bone and soft-tissue grafting, wisdom teeth removal, and full mouth reconstruction—are planned with in-house 3D CBCT imaging and completed under one roof whenever clinically appropriate.

${CONTACT_BLOCK}`,
  },

  "/team": {
    title: `Meet Our Bend Dental Team | ${BUSINESS.name}`,
    description:
      "Meet the hygienists, dental assistant, and front-office team caring for patients alongside Dr. Andy Engel at Living Dental Health in Bend, Oregon.",
    body: () => `# Meet the ${BUSINESS.name} Team

At ${BUSINESS.name}, patients see familiar faces at every visit. Alongside [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about), our long-tenured clinical and administrative team delivers 60-minute hygiene appointments, calm surgical support, and clear insurance and scheduling guidance.

## Team Roles & Patient Care

- **Clinical Leadership — ${BUSINESS.doctor.fullDisplayName}:** General, cosmetic, restorative, surgical, and implant dentistry in Bend since ${BUSINESS.doctor.practicingSince}.
- **Dental Hygiene Team:** Dedicated 60-minute preventive cleanings, periodontal maintenance, digital X-rays, and routine oral cancer screenings—recognized as CommunityVotes Bend Platinum Winner for Dental Hygiene Clinic (2025 and 2026).
- **Chairside Dental Assisting:** Restorative, cosmetic, 3D CBCT imaging, and oral surgery chairside care focused on patient comfort and gentle pacing.
- **Front Office & Patient Coordination:** Scheduling, dental insurance benefit verification, CareCredit financing, and the Living Dental Health In-Office Plan.

${CONTACT_BLOCK}`,
  },

  "/contact": {
    title: `Contact & Schedule | ${BUSINESS.name} — Bend, OR`,
    description:
      "Call (541) 550-5311 or send an appointment inquiry to Living Dental Health at 930 SW Yates Dr, Bend, OR 97702. Open Tuesday–Friday 8:00 AM–5:00 PM.",
    body: () => `# Contact ${BUSINESS.name}

We welcome new patients (${BUSINESS.newPatientAges}) from Bend, Redmond, Sisters, Sunriver, La Pine, Deschutes County, and across Central Oregon.

## Office Details

- **Practice Name:** ${BUSINESS.name} (${BUSINESS.legalName})
- **Address:** ${BUSINESS.address.formatted} (Westside Bend, near Century Drive and OSU-Cascades)
- **Phone:** ${BUSINESS.phoneDisplay}
- **Email:** ${BUSINESS.email}
- **Office Hours:** ${BUSINESS.hours.inlineSummary} (${BUSINESS.hours.closedSummary})

## How Appointment Inquiries Work

1. **Call directly during office hours:** Dial ${BUSINESS.phoneDisplay} Tuesday through Friday between 8:00 AM and 5:00 PM for immediate scheduling or urgent dental questions.
2. **Submit an online inquiry at ${ORIGIN}/contact:** Provide your **name** and **either an email address or phone number** (plus optional reason for visit and notes). Our Bend front-desk team reviews every message and follows up on our next business day.
3. **Privacy reminder:** Please do not submit sensitive medical history, Social Security numbers, or insurance member IDs through the public website form. Clinical intake forms are completed securely as part of new-patient registration.
4. **Dental emergencies:** If you are experiencing severe swelling, trauma, or uncontrolled bleeding outside office hours, call ${BUSINESS.phoneDisplay} for recorded instructions or seek urgent medical care.

${CONTACT_BLOCK}`,
  },

  "/privacy": {
    title: `Website Privacy Policy & HIPAA Notice | ${BUSINESS.name}`,
    description:
      "How Living Dental Health, PLLC handles website inquiries, analytics, cookies, and patient privacy at 930 SW Yates Dr, Bend, OR 97702.",
    body: () => `# Website Privacy Policy & Patient Privacy Notice

**Effective Date:** November 2026  
**Entity:** ${BUSINESS.legalName} (dba ${BUSINESS.name})  
**Location:** ${BUSINESS.address.formatted} · ${BUSINESS.phoneDisplay} · ${BUSINESS.email}

## 1. Website Inquiries vs. Clinical HIPAA Dental Records

This Privacy Policy governs information collected through **${ORIGIN}**. When you become a dental patient of ${BUSINESS.legalName}, your clinical charts, X-rays, CBCT scans, treatment plans, and billing records are Protected Health Information (PHI) governed by federal **HIPAA** regulations and Oregon health-privacy law. You can review our clinical HIPAA Notice of Privacy Practices and Financial Consent form at [${ORIGIN}/documents/consent-services-insurance-financial-hipaa.pdf](${ORIGIN}/documents/consent-services-insurance-financial-hipaa.pdf).

Because standard website contact forms and email are intended for scheduling and general questions rather than encrypted clinical chart transmission, **please do not send sensitive medical histories, prescription lists, Social Security numbers, or payment card details through the website contact form.**

## 2. Information Collected on This Website

- **Contact & Appointment Inquiry Details:** When you submit our contact form, we collect your name, the email address and/or phone number you provide, your general reason for reaching out, and any message you choose to include.
- **Technical & Security Logs:** Our hosting provider (Vercel) and email delivery service (Resend) process standard request metadata such as IP address, browser user-agent, and timestamps to deliver messages reliably and prevent automated spam.

## 3. How We Use Your Information

- Responding to your scheduling request or question by phone or email.
- Coordinating your first-visit appointment with our Bend front-office team.
- Maintaining site security, accessibility, and technical reliability.

We **never** sell, rent, or trade visitor contact information to data brokers, advertisers, or third-party marketers.

## 4. Service Providers & Data Retention

Website hosting is provided by Vercel Inc. and form notification emails are delivered through Resend Inc. to our practice inbox (${BUSINESS.email}). Inquiry emails are retained only as long as needed to respond to your request and manage office communications.

## 5. Your Privacy Choices & Contact

To request access to, correction of, or deletion of a website inquiry you submitted—or if you have questions about our clinical HIPAA privacy practices—contact ${BUSINESS.legalName} at **${BUSINESS.phoneDisplay}**, email **${BUSINESS.email}**, or write to **${BUSINESS.address.formatted}**.`,
  },

  "/accessibility": {
    title: `Accessibility Statement | ${BUSINESS.name}`,
    description:
      "Living Dental Health's commitment to digital accessibility (WCAG 2.1 AA) and physical office accessibility in Bend, Oregon.",
    body: () => `# Accessibility Statement

${BUSINESS.name} is committed to ensuring that both our Bend dental office at ${BUSINESS.address.formatted} and our website (${ORIGIN}) are welcoming and accessible to people of all abilities.

## Digital Accessibility

We aim to conform to the **Web Content Accessibility Guidelines (WCAG) 2.1 Level AA**, including semantic heading hierarchy, keyboard navigation, descriptive image text, readable typography, and accessible color contrast across light and dark sections.

## In-Office Accessibility & Support

If you need accommodations for mobility, hearing, vision, sensory sensitivity, or dental anxiety during your visit—or if any page or PDF document on this site is difficult to use—please call us at **${BUSINESS.phoneDisplay}** or email **${BUSINESS.email}** and our team will gladly assist you directly.

${CONTACT_BLOCK}`,
  },

  "/general-dentistry": {
    title: `General Dentistry in Bend, OR | Cleanings, Crowns & CBCT | ${BUSINESS.name}`,
    description:
      "Comprehensive general dentistry in Bend, Oregon with Dr. Andy Engel: 60-minute cleanings, tooth-colored fillings, porcelain crowns, bridges, dentures, and in-house 3D CBCT.",
    body: () => `# General Dentistry in Bend, Oregon

Preventive and restorative dental care with [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) at ${BUSINESS.name}—built around 60-minute hygiene appointments, conservative diagnostics, and long-lasting restorations.

## Preventive & Restorative Services

- **60-Minute Dental Cleanings & Comprehensive Exams:** Unhurried hygiene visits with gentle scaling, polishing, periodontal charting, digital X-rays as needed, and a routine [oral cancer screening](${ORIGIN}/oral-cancer-screening) at no additional fee.
- **In-House 3D CBCT & Digital Panoramic Imaging:** High-resolution three-dimensional cone-beam CT imaging in our Bend office for precise root, jawbone, sinus, and joint evaluation without an outside referral.
- **Tooth-Colored Composite Fillings:** Mercury-free composite restorations bonded conservatively to natural tooth structure and shade-matched for a seamless appearance.
- **Porcelain Dental Crowns:** Custom, bite-calibrated crowns designed to protect cracked, heavily filled, or worn teeth with natural translucency and durability.
- **Fixed Dental Bridges:** Custom tooth-supported or implant-supported bridges to restore missing teeth and prevent neighboring teeth from shifting.
- **Full & Partial Dentures:** Custom-fitted removable prosthetics—and implant-retained overdenture options—crafted for stable chewing, clear speech, and natural facial support.

## Scope & Specialist Coordination

When a tooth requires root canal therapy (endodontics) or pediatric specialty care for children under age 12, Dr. Engel coordinates directly with trusted Bend specialists and restores the tooth in-house afterward when needed.

${renderMdTable(
  "Fillings vs. Dental Crowns vs. Bridges & Implants",
  [
    "Clinical Question",
    "Composite Filling",
    "Porcelain Dental Crown",
    "Fixed Dental Bridge",
    "Single Dental Implant",
  ],
  [
    [
      "When Dr. Engel recommends it",
      "Small-to-moderate cavity or minor chip with strong surrounding enamel walls",
      "Cracked tooth, failing large silver/composite filling, severe wear, or protection after a root canal",
      "One or two missing teeth when neighboring anchor teeth already benefit from full crowns",
      "Missing or non-restorable tooth when preserving healthy adjacent teeth and jawbone is a priority",
    ],
    [
      "Natural root status",
      "Healthy natural root preserved",
      "Natural root preserved (endodontic referral coordinated first if nerve is infected)",
      "Missing tooth bridged across crowned adjacent roots",
      "Titanium implant replaces the missing root in the jawbone",
    ],
    [
      "Effect on neighboring teeth",
      "None",
      "None — covers only the weakened tooth",
      "Adjacent supporting teeth are shaped to receive anchor crowns",
      "None — neighboring healthy teeth remain untouched",
    ],
    [
      "Typical appointment timeline",
      "Single visit",
      "Preparation & custom digital/shade design, followed by final crown seating",
      "Preparation, custom bridge fabrication, and final cementation",
      "3D CBCT guided placement, bone integration healing phase, then custom abutment & crown",
    ],
  ],
  "Living Dental Health does not perform root canals in-house; when a cracked or deeply decayed tooth needs endodontic care first, we refer to a trusted Bend endodontist and place your custom porcelain crown here afterward."
)}

## Related Bend Patient Guides

- [Worn-Down or Cracked Teeth in Bend: Crowns, Veneers, or Bite Reconstruction?](${ORIGIN}/articles/worn-down-cracked-teeth-bend-oregon-crowns-veneers-or-bite-reconstruction)
- [Not All Dental Cleanings Are the Same: Prophy vs. Perio](${ORIGIN}/articles/not-all-dental-cleanings-are-the-same-understanding-the-difference-between-prophy-and-perio-cleanings)
- [Dental Implant vs. Bridge: Which Is Right for a Missing Tooth?](${ORIGIN}/articles/dental-implants-vs-dental-bridges-filling-the-gap-in-your-smile)
- [New to Bend? PPO Dental Insurance, Out-of-Network Care & Membership Guide](${ORIGIN}/articles/new-to-bend-oregon-dental-insurance-out-of-network-ppo-and-membership-guide)

${renderMdFaq(generalDentistryFaq)}

${renderContactBlock("cleaning-exam")}`,
  },

  "/cosmetic-dentistry": {
    title: `Cosmetic Dentistry in Bend, OR | Veneers, Whitening & Smile Design | ${BUSINESS.name}`,
    description:
      "Cosmetic dentistry in Bend, Oregon with Dr. Andy Engel: porcelain veneers, dental bonding, teeth whitening, ClearCorrect aligners, and custom smile design.",
    body: () => `# Cosmetic Dentistry in Bend, Oregon

Natural, conservative smile design planned and performed personally by [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about)—backed by ${BUSINESS.doctor.ceHours} hours of continuing education in cosmetic and reconstructive dentistry.

## Cosmetic Dental Treatments

- **Porcelain Veneers:** Ultra-custom ceramic veneers planned around facial proportions, lip dynamics, natural translucency, and balanced bite function—never bulky or artificial.
- **Cosmetic Dental Bonding:** Conservative, single-visit composite artistry to repair chips, close small gaps, or refine worn tooth edges while preserving healthy enamel.
- **[Professional Teeth Whitening](${ORIGIN}/teeth-whitening):** Dentist-supervised whitening and custom bleaching plans tailored around tooth sensitivity and existing restorations.
- **[ClearCorrect Clear Aligners](${ORIGIN}/clear-correct-braces):** Removable, doctor-supervised clear aligners to straighten crowded or spaced teeth without metal brackets (provided by Dr. Engel since 2001).
- **Custom Smile Design & [Full Mouth Reconstruction](${ORIGIN}/full-mouth-reconstruction):** Coordinated aesthetic and functional rehabilitation when worn, missing, or older dental work requires a unified plan.

See documented clinical cases from Dr. Engel's chair on our [Before & After Gallery](${ORIGIN}/before-and-after).

${renderMdTable(
  "Matching Cosmetic Treatments to What You Want to Change",
  [
    "Primary Goal",
    "Recommended Approach",
    "How Natural Enamel Is Treated",
    "Typical Timeline",
  ],
  [
    [
      "Brighten natural tooth shade",
      "Professional Teeth Whitening (/teeth-whitening)",
      "Non-invasive; lifts staining on natural enamel (does not change existing crowns or fillings)",
      "Consultation + custom bleaching or in-office plan",
    ],
    [
      "Fix a small chip, worn edge, or narrow gap",
      "Cosmetic Dental Bonding",
      "Mercury-free composite sculpted conservatively onto the tooth in one visit",
      "Often 1 appointment",
    ],
    [
      "Straighten crowded, rotated, or spaced teeth (ages 12+)",
      "ClearCorrect Clear Aligners (/clear-correct-braces)",
      "Moves natural teeth into healthier alignment without metal brackets, preserving enamel",
      "Individualized series of removable trays + custom retainers",
    ],
    [
      "Reshape discolored, worn, or uneven front teeth",
      "Custom Porcelain Veneers",
      "Conservative ceramic shells designed around facial proportions, lip line, and bite harmony",
      "Smile design planning + preparation & seating visits",
    ],
  ],
  "When front-tooth wear comes from heavy grinding or bite collapse rather than surface cosmetics alone, Dr. Engel evaluates whether bite-calibrated Full Mouth Reconstruction or a custom nightguard is needed to protect your ceramic work."
)}

${renderMdFaq(cosmeticDentistryFaq)}

${renderContactBlock("cosmetic-aligners")}`,
  },

  "/teeth-whitening": {
    ...(() => {
      const rendered = renderCosmeticServiceMarkdown("whitening");
      return {
        title: rendered.title,
        description: rendered.description,
        body: () => rendered.body,
      };
    })(),
  },

  "/clear-correct-braces": {
    ...(() => {
      const rendered = renderCosmeticServiceMarkdown("aligners");
      return {
        title: rendered.title,
        description: rendered.description,
        body: () => rendered.body,
      };
    })(),
  },

  "/implants-surgery": {
    title: `Dental Implants & Oral Surgery in Bend, OR | ${BUSINESS.name}`,
    description:
      "In-house dental implants, 3D CBCT surgical planning, bone and tissue grafting, wisdom teeth removal, and gentle tooth extractions in Bend, Oregon.",
    body: () => `# Dental Implants & Oral Surgery in Bend, Oregon

At ${BUSINESS.name}, [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) plans and performs surgical procedures right in our Bend office—combining **in-house 3D CBCT cone-beam imaging**, custom surgical guides, and optional [mild oral sedation](${ORIGIN}/sedation-dentistry) so patients rarely need to visit an unfamiliar surgical clinic.

## In-House Surgical & Implant Services

- **[Dental Implants](${ORIGIN}/dental-implants):** Single-tooth, multi-tooth, and full-arch implant placement and custom crown/bridge restoration under one roof, guided by 3D CBCT scans and custom 3D-printed surgical guides.
- **[Bone & Soft-Tissue Grafting](${ORIGIN}/bone-grafting):** Socket preservation, ridge augmentation, and soft-tissue grafting performed directly by Dr. Engel to support long-term implant stability and gum health.
- **[Wisdom Teeth Removal](${ORIGIN}/wisdom-teeth-removal):** Individualized clinical and 3D radiographic assessment of third molars, with in-office removal of erupted or impacted wisdom teeth when clinically indicated.
- **[Dental Extractions](${ORIGIN}/dental-extractions):** Gentle, atraumatic tooth removal under thorough local anesthesia (with optional Halcion oral sedation) and proactive replacement planning.

Review recovery guidance anytime on our [Post-Operative Instructions](${ORIGIN}/patient-info/post-op) page.

${renderMdFaq(implantsSurgeryFaq)}

${renderContactBlock("dental-implants")}`,
  },

  "/dental-implants": {
    title: `Dental Implants in Bend, OR | 3D CBCT Guided Placement | ${BUSINESS.name}`,
    description:
      "Single-tooth to full-arch dental implants in Bend, Oregon—planned with in-house 3D CBCT imaging and custom 3D-printed surgical guides, placed and restored by Dr. Andy Engel.",
    body: () => `# Dental Implants in Bend, Oregon

[${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) plans, places, and restores dental implants in-house at ${BUSINESS.name} in Bend, Oregon—from a single missing tooth to implant bridges and full-arch restorations.

## Why Patients Choose In-House Guided Implant Care

1. **In-House 3D CBCT Imaging:** We capture a three-dimensional scan of your jawbone, nerve pathways, and sinuses right in our office—no outside imaging center required.
2. **Custom 3D-Printed Surgical Guides:** Implant angle, depth, and final crown emergence are digitally planned before surgery so placement is predictable and minimally invasive.
3. **Bone Grafting When Needed:** If a site needs socket preservation or [bone grafting](${ORIGIN}/bone-grafting), Dr. Engel performs it in the same practice.
4. **Placement + Final Restoration by One Dentist:** The same dentist designing your final crown or bridge places the implant, ensuring ideal bite alignment and cleanability.

## Candidacy, Timeline & Investment

Implant timelines depend on healing, bone volume, and whether grafting is needed. During a dedicated consultation, Dr. Engel reviews your 3D scan, compares implants with bridges or partials, and provides a transparent written fee estimate before treatment begins.

${renderMdTable(
  "Single-Dentist 3D-Guided Implants vs. Multi-Office Referrals",
  [
    "Stage of Care",
    "Living Dental Health (Under One Roof in Bend)",
    "Typical Multi-Office Referral Workflow",
  ],
  [
    [
      "3D CBCT Bone & Nerve Scan",
      "Captured in-house at 930 SW Yates Dr during your planning visit",
      "Often referred to an outside imaging center or separate surgical clinic",
    ],
    [
      "Crown-Down Surgical Planning",
      "Dr. Engel plans final crown bite and angle first, then 3D-prints a custom surgical guide in-house",
      "Surgeon places the fixture; restorative dentist adapts the crown months later",
    ],
    [
      "Extraction & Bone Grafting (If Needed)",
      "Performed in-house by Dr. Engel with optional mild oral Halcion sedation",
      "Coordinated across separate surgical and restorative offices",
    ],
    [
      "Final Abutment, Crown & Follow-Up",
      "Restored and maintained by the same dentist and hygiene team who planned your surgery",
      "Split records, separate billing offices, and handoffs between providers",
    ],
  ],
  "When a case involves complex medical needs or requires IV sedation or general anesthesia, Dr. Engel coordinates transparently with trusted Bend specialists."
)}

${renderMdTable(
  "What Every Bend Dental Implant Estimate Should Itemize",
  [
    "Treatment Component",
    "Why It Matters Clinically",
    "Questions to Ask Before Starting",
  ],
  [
    [
      "Exam & 3D CBCT Imaging",
      "Measures exact bone height, width, sinus floor, and nerve position before surgery",
      "Is the 3D CBCT scan included in my diagnostic or surgical estimate?",
    ],
    [
      "Tooth Removal & Socket Graft",
      "Preserves jawbone ridge volume when a failing tooth must be removed first",
      "Do I need an extraction or bone graft, and how does that affect healing time?",
    ],
    [
      "Custom 3D Surgical Guide & Implant Post",
      "Guides precise angle and depth so the implant supports natural chewing forces",
      "Does the quote use a custom 3D surgical guide, and is post-op follow-up included?",
    ],
    [
      "Temporary Tooth (When Needed)",
      "Maintains appearance or spacing while bone integrates over several months",
      "What will I wear in a visible smile zone while the implant heals?",
    ],
    [
      "Custom Abutment & Final Crown",
      "The connector and custom ceramic tooth you actually see and chew with every day",
      "Are both the abutment and final custom crown included, or billed separately later?",
    ],
  ],
  "Living Dental Health provides written, itemized treatment estimates after your examination—never teaser pricing."
)}

## Related Bend Patient Guides

- [3D-Guided Dental Implants in Bend, OR: One-Dentist Planning & Estimate Guide](${ORIGIN}/articles/dental-implants-bend-oregon-3d-guided-single-dentist-guide)
- [Dental Implant vs. Bridge: Which Is Right for a Missing Tooth?](${ORIGIN}/articles/dental-implants-vs-dental-bridges-filling-the-gap-in-your-smile)
- [Why a Missing Tooth and a Bone Graft Often Go Hand in Hand](${ORIGIN}/articles/a-missing-tooth-and-a-bone-graft-goes-hand-in-hand-understanding-the-importance-of-bone-grafts-to-long-term-oral-health)

${renderMdFaq(dentalImplantsFaq)}

${renderContactBlock("dental-implants")}`,
  },

  "/bone-grafting": {
    title: `Dental Bone Grafting in Bend, OR | ${BUSINESS.name}`,
    description:
      "In-house dental bone and soft-tissue grafting in Bend, Oregon with Dr. Andy Engel—evaluated with 3D CBCT imaging to preserve jawbone and support dental implants.",
    body: () => `# Dental Bone & Tissue Grafting in Bend, Oregon

When a tooth is lost, infected, or affected by periodontal bone loss, the surrounding jawbone naturally resorbs over time. At ${BUSINESS.name}, [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) performs **in-house bone grafting and soft-tissue grafting** to preserve ridge volume and build a stable foundation for [dental implants](${ORIGIN}/dental-implants) or restorative care.

## How Bone Grafting Is Planned & Performed

- **3D CBCT Bone Volume Assessment:** In-house cone-beam CT imaging measures exact bone height, width, and density before recommending any graft.
- **Socket Preservation at Extraction:** Placing bone graft material immediately after a [tooth extraction](${ORIGIN}/dental-extractions) helps prevent ridge collapse and simplifies future implant placement.
- **Ridge & Implant-Site Grafting:** Targeted grafting restores bone support where teeth have been missing for months or years.
- **Comfort & Aftercare:** Procedures are completed under profound local anesthesia with optional [oral conscious sedation](${ORIGIN}/sedation-dentistry) and clear [post-op instructions](${ORIGIN}/patient-info/post-op).

${renderMdFaq(boneGraftingFaq)}

${renderContactBlock("oral-surgery-extraction")}`,
  },

  "/wisdom-teeth-removal": {
    title: `Wisdom Teeth Evaluation & Removal in Bend, OR | ${BUSINESS.name}`,
    description:
      "Individualized wisdom teeth evaluation with 3D CBCT imaging and in-office third-molar removal in Bend, Oregon with Dr. Andy Engel.",
    body: () => `# Wisdom Teeth Evaluation & Removal in Bend, Oregon

Not every wisdom tooth needs automatic extraction—and not every impacted wisdom tooth requires an outside oral-surgery referral. At ${BUSINESS.name}, [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) evaluates third molars individually using digital X-rays and **in-house 3D CBCT imaging** to see exact root anatomy, sinus proximity, and nerve position.

## What We Evaluate

- **Monitor vs. Remove:** Healthy, fully erupted wisdom teeth with adequate space and hygiene access can often be monitored during routine exams. Removal is recommended when impaction, pericoronitis (gum infection), decay, cyst formation, crowding pressure, or damage to adjacent second molars is present or likely.
- **In-Office Comfort Options:** Procedures are performed under thorough local anesthesia, with optional [Halcion oral conscious sedation](${ORIGIN}/sedation-dentistry) for anxious patients. (Patients requiring IV sedation or general anesthesia are referred to a trusted Bend oral surgeon.)
- **Clear Recovery Support:** Every surgical patient receives written and verbal [post-operative care instructions](${ORIGIN}/patient-info/post-op) and direct follow-up access to our Bend team.

${renderMdFaq(wisdomTeethFaq)}

${renderContactBlock("oral-surgery-extraction")}`,
  },

  "/dental-extractions": {
    title: `Gentle Tooth Extractions in Bend, OR | ${BUSINESS.name}`,
    description:
      "Careful evaluation, gentle in-office tooth extractions, socket preservation bone grafting, and tooth replacement planning in Bend, Oregon with Dr. Andy Engel.",
    body: () => `# Dental Extractions in Bend, Oregon

Saving your natural tooth is always our first priority. When deep structural fracture, non-restorable decay, or advanced bone loss makes saving a tooth predictable neither in comfort nor longevity, [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) performs gentle, atraumatic tooth extractions right in our Bend office.

## What to Expect

1. **Clear Diagnosis First:** Digital X-rays or 3D CBCT imaging confirm whether a crown, filling, or specialist root canal can save the tooth before extraction is recommended.
2. **Gentle Technique & Optional Sedation:** Profound local anesthesia, unhurried pacing, and optional [mild oral sedation](${ORIGIN}/sedation-dentistry) keep the visit calm and comfortable.
3. **Socket Preservation & Replacement Planning:** Before removing a tooth, Dr. Engel discusses whether [bone grafting](${ORIGIN}/bone-grafting) at the time of extraction is advisable to preserve jawbone for a future [dental implant](${ORIGIN}/dental-implants) or bridge.
4. **Guided Healing:** Detailed [post-op instructions](${ORIGIN}/patient-info/post-op) protect the healing blood clot and minimize dry-socket risk.

${renderMdFaq(dentalExtractionsFaq)}

${renderContactBlock("oral-surgery-extraction")}`,
  },

  "/full-mouth-reconstruction": {
    title: `Full Mouth Reconstruction in Bend, OR | ${BUSINESS.name}`,
    description:
      "Comprehensive, bite-calibrated full mouth reconstruction in Bend, Oregon—planned and completed in-house by Dr. Andy Engel (1,000+ hours of continuing education).",
    body: () => `# Full Mouth Reconstruction in Bend, Oregon

Full mouth reconstruction restores health, comfort, chewing strength, and natural aesthetics when severe tooth wear, grinding, acid erosion, multiple missing teeth, bite collapse, or failing older dental work affect the entire mouth—not just a single tooth.

## Why Experience & One-Dentist Continuity Matter

Rebuilding a bite without precise occlusal planning can trigger jaw joint (TMJ) pain, chronic headaches, chipped porcelain, or speech changes. [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) brings **${BUSINESS.doctor.ceHours} hours of postgraduate continuing education** in full mouth reconstruction, occlusion, and smile design—along with years practicing alongside a prosthodontist—and plans and delivers the entire reconstruction personally.

## Phased, Personalized Planning

- **Comprehensive Diagnostics:** 3D CBCT imaging, digital records, periodontal evaluation, joint/muscle assessment, and aesthetic study models.
- **Coordinated Modalities:** Custom porcelain crowns, veneers, [dental implants](${ORIGIN}/dental-implants), bridges, [bone grafting](${ORIGIN}/bone-grafting), and bite equilibration sequenced logically—often in manageable phases.
- **Documented Results:** View real full-mouth and cosmetic cases on our [Before & After Gallery](${ORIGIN}/before-and-after).

${renderMdTable(
  "Single-Tooth Care vs. Smile Design vs. Full Mouth Reconstruction",
  [
    "Clinical Factor",
    "Single-Tooth Crown or Filling",
    "Cosmetic Smile Design",
    "Full Mouth Reconstruction",
  ],
  [
    [
      "Primary clinical goal",
      "Repair isolated decay, a cracked cusp, or a single worn restoration",
      "Improve tooth color, symmetry, spacing, or shape in a stable, healthy bite",
      "Rebuild lost vertical bite height, chewing function, jaw comfort, and aesthetics together",
    ],
    [
      "Typical starting condition",
      "1–2 affected teeth while neighboring teeth and jaw joints function comfortably",
      "Healthy gums and balanced occlusion with aesthetic concerns on visible front teeth",
      "Generalized bruxism/acid wear, multiple missing or failing teeth, collapsed bite, or chronic jaw strain",
    ],
    [
      "Occlusal (bite) engineering",
      "Conforms new crown or filling to your existing bite",
      "Preserves existing functional guidance while refining smile proportions",
      "Re-establishes balanced jaw joint (TMJ) position, anterior guidance, and even posterior force distribution",
    ],
    [
      "Treatment pacing",
      "Usually 1–2 appointments",
      "Typically 2–3 visits (longer if paired with ClearCorrect alignment)",
      "Comprehensive diagnostic records first, often sequenced in comfortable, predictable phases over months",
    ],
  ],
  "When an individual tooth has nerve involvement requiring root canal therapy before crown restoration, Dr. Engel coordinates with a trusted Bend endodontist and completes the final bite-calibrated restoration in-house."
)}

## Related Bend Patient Guides

- [Worn-Down or Cracked Teeth in Bend: Crowns, Veneers, or Bite Reconstruction?](${ORIGIN}/articles/worn-down-cracked-teeth-bend-oregon-crowns-veneers-or-bite-reconstruction)
- [Unmasking the Damage of Clenching and Grinding Teeth](${ORIGIN}/articles/unmasking-the-damage-of-clenching-and-grinding-teeth-and-how-to-fight-back)
- [Why Your Chronic Headache May Be TMD](${ORIGIN}/articles/why-your-chronic-headache-may-be-tmd-and-how-your-dentist-can-help)

${renderMdFaq(fullMouthReconstructionFaq)}

${renderContactBlock("crowns-reconstruction")}`,
  },

  "/sedation-dentistry": {
    title: `Sedation Dentistry in Bend, OR | Gentle Oral Conscious Sedation | ${BUSINESS.name}`,
    description:
      "Calm, judgment-free sedation dentistry in Bend, Oregon with Dr. Andy Engel—combining unhurried care with mild Halcion (triazolam) oral conscious sedation.",
    body: () => `# Sedation Dentistry in Bend, Oregon

Dental anxiety, a sensitive gag reflex, past traumatic dental experiences, or a lengthy surgical appointment should never keep you from getting healthy, comfortable dental care. At ${BUSINESS.name}, we pair a quiet, judgment-free environment with **mild oral conscious sedation using Halcion (triazolam)** when clinically appropriate.

## How Oral Conscious Sedation Works

- **Complimentary 15-Minute Talk-Only Meet & Greet:** Nervous patients can visit our Westside Bend office to talk with Dr. Engel for 15 minutes—no exam chair, no dental instruments, and zero pressure—before scheduling clinical care.
- **Awake Yet Deeply Relaxed:** Taken by mouth shortly before your appointment, Halcion eases anxiety and time awareness while allowing you to breathe on your own and respond to Dr. Engel.
- **Medical Safety Screening:** Dr. Engel reviews your health history, current medications, and allergies in advance to confirm oral sedation is safe for you.
- **Escort Requirement:** Because drowsiness lingers for several hours, patients taking Halcion must have a trusted adult drive them to and from our Bend office.
- **Scope Clarity:** Living Dental Health provides mild oral sedation and thorough local anesthesia in-house; we do **not** administer IV sedation or general anesthesia.

${renderMdTable(
  "Matching Comfort Options to Your Level of Anxiety",
  [
    "What to Expect",
    "Unrushed Pace + Gentle Local Anesthesia",
    "Mild Oral Sedation (Halcion / Triazolam)",
    "IV Sedation or General Anesthesia (Referred Out)",
  ],
  [
    [
      "Provided in-house at Living Dental Health?",
      "Yes — standard at every hygiene, restorative, and surgical visit",
      "Yes — prescribed selectively by Dr. Engel after reviewing your medical history",
      "No — referred to a trusted Bend oral surgeon or dental anesthesiologist when appropriate",
    ],
    [
      "Level of awareness",
      "Fully awake, calm, and in complete control with pause signals anytime",
      "Conscious and responsive, yet deeply relaxed (light chairside sleep is common)",
      "Deep IV sedation or full unconsciousness with specialized anesthesia monitoring",
    ],
    [
      "Driving & recovery after your visit",
      "Drive yourself home and return to normal Bend activities once numbness fades",
      "Adult driver required to and from 930 SW Yates Dr; rest at home for the remainder of the day",
      "Escort, fasting, and surgical-center recovery protocols managed by the specialist",
    ],
    [
      "Best fit for (ages 12+)",
      "Routine 60-minute cleanings, talk-first consults, fillings, crowns, and mild apprehension",
      "Moderate dental anxiety, strong gag reflex, past rough experiences, or longer implant/surgical visits",
      "Severe medical phobia, complex hospital-grade cases, or patients who require being completely asleep",
    ],
  ],
  "Safety comes first: bring a complete list of current medications and supplements to your consultation so Dr. Engel can verify whether Halcion (triazolam) is safe and appropriate for you."
)}

## Related Bend Patient Guides

- [Dental Anxiety in Bend, OR: Talk-First Visits, 60-Minute Pace & Mild Oral Sedation Guide](${ORIGIN}/articles/dental-anxiety-gentle-dentist-bend-oregon-oral-sedation-guide)
- [Dental Anxiety: How to Get Comfortable With a Dentist in Bend](${ORIGIN}/articles/dental-anxiety-and-sedation-options)

${renderMdFaq(sedationDentistryFaq)}

${renderContactBlock("sedation-meet-and-greet")}`,
  },

  "/oral-cancer-screening": {
    title: `Oral Cancer Screening in Bend, OR | Included in Routine Exams | ${BUSINESS.name}`,
    description:
      "Quick, painless visual and palpation oral cancer screening included at no extra charge during every routine cleaning and dental exam at Living Dental Health in Bend, OR.",
    body: () => `# Oral Cancer Screening in Bend, Oregon

Early detection dramatically improves outcomes for oral and oropharyngeal cancers. At ${BUSINESS.name}, a thorough **1–2 minute visual and physical oral cancer screening is included at no extra charge** during every routine hygiene cleaning and dental exam.

## What We Check

- **Visual Soft-Tissue Exam:** Careful inspection of the lips, tongue (top, sides, and underside), floor of the mouth, cheeks, palate, gums, and back of the throat for persistent red or white patches, sores, or tissue changes.
- **Gentle Palpation:** Checking the jawline, neck, and oral tissues for unusual lumps, firmness, or asymmetry.
- **When to Call Sooner:** If you notice a mouth sore, lump, numbness, or hoarseness that lasts longer than **two weeks**, call ${BUSINESS.phoneDisplay} promptly rather than waiting for your next six-month cleaning.

${renderMdFaq(oralCancerScreeningFaq)}

${renderContactBlock("cleaning-exam")}`,
  },

  "/patient-info": {
    title: `New Patient Info, Insurance & In-Office Plan | ${BUSINESS.name}`,
    description:
      "What to expect at your first dental visit, dental insurance billing, CareCredit financing, downloadable forms, and the Living Dental Health In-Office Plan in Bend, OR.",
    body: () => `# Patient Information, Insurance & Financing

Welcome to ${BUSINESS.name}. We care for patients **${BUSINESS.newPatientAges}** across Bend and Central Oregon, with unhurried first visits focused on listening to your goals before recommending treatment.

## Your First Visit

Expect a thorough conversation with [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about), necessary digital X-rays or 3D CBCT imaging, a gentle gum and tooth evaluation, an oral cancer screening, and a clear, prioritized explanation of any findings—never high-pressure sales.

## Insurance, In-Office Plan & Financing

- **Dental Insurance:** We are in-network with a variety of dental plans, provide the same level of care out-of-network, submit claims on your behalf, and give upfront cost estimates before treatment begins.
- **Living Dental Health In-Office Plan:** Designed for patients without traditional dental insurance, ranging from preventive coverage (cleanings, X-rays, and exams) to comprehensive options. Call ${BUSINESS.phoneDisplay} for current plan tiers.
- **Payment & CareCredit Financing:** Visa, Mastercard, Discover, American Express, and monthly payment options through CareCredit for larger restorative, cosmetic, or implant treatment plans.

${renderMdTable(
  "How Bend Patients Cover Preventive & Restorative Care",
  [
    "Coverage Path",
    "How It Works at Living Dental Health",
    "Best Suited For",
  ],
  [
    [
      "In-Network PPO Insurance",
      "Contracted plan allowances apply; our Bend front desk submits claims and provides pre-treatment estimates",
      "Patients enrolled in one of our participating PPO dental plans",
    ],
    [
      "Out-of-Network PPO Insurance",
      "You can still choose Dr. Engel with most PPO plans; we file claims on your behalf and help verify how your plan reimburses out-of-network care",
      "Patients keeping an employer or retiree PPO who prioritize a single-dentist relationship over insurer-assigned rosters",
    ],
    [
      "Living Dental Health In-Office Plan",
      "Direct membership with our practice covering preventive care (cleanings, exams, routine X-rays) plus options for ongoing care—no deductibles or claim denials",
      "Self-employed Central Oregonians, retirees, and families without traditional dental insurance",
    ],
    [
      "CareCredit Monthly Financing",
      "Spreads larger restorative, cosmetic, implant, or phased reconstruction plans into predictable monthly payments",
      "Implants, crowns, ClearCorrect, or multi-stage care alongside or independent of insurance",
    ],
  ],
  "Call (541) 550-5311 with your insurance card—or ask about our in-office dental plan—and Samantha and our front-office team will walk through your exact options before your appointment."
)}

## Patient Documents & Aftercare

- [Consent for Services, Insurance Coverage, Financial Policy & HIPAA Notice (PDF)](${ORIGIN}/documents/consent-services-insurance-financial-hipaa.pdf)
- [Post-Operative Care Instructions](${ORIGIN}/patient-info/post-op)
- [New to Bend, OR? PPO Dental Insurance, Out-of-Network Care & Membership Guide](${ORIGIN}/articles/new-to-bend-oregon-dental-insurance-out-of-network-ppo-and-membership-guide)
- [Understanding Your First Dental Appointment at Living Dental Health](${ORIGIN}/articles/understanding-your-first-dental-appointment-at-living-dental-health)

${renderMdFaq(patientInfoFaq)}

${renderContactBlock("new-patient")}`,
  },

  "/patient-info/post-op": {
    title: `Post-Operative Dental Care Instructions | ${BUSINESS.name}`,
    description:
      "Aftercare instructions from Dr. Andy Engel in Bend, OR for tooth extractions, wisdom teeth removal, dental implants, bone grafting, crowns, and fillings.",
    body: () => `# Post-Operative Dental Care Instructions

Clear home care supports comfortable healing after oral surgery or restorative dental treatment at ${BUSINESS.name}. Always follow any personalized instructions given to you at chairside, and call **${BUSINESS.phoneDisplay}** if you have questions or unexpected symptoms.

## Extractions, Wisdom Teeth, Dental Implants & Bone Grafting

- **Protect the Blood Clot (First 24–48 Hours):** Bite gently with firm pressure on gauze pads for 30–45 minutes to control oozing. Do **not** drink through a straw, spit forcefully, smoke, or vape for at least 72 hours, as suction can dislodge the clot and cause dry socket.
- **Swelling & Comfort:** Apply an ice pack to the cheek in 20-minute intervals during the first 24 hours. Take prescribed or recommended pain relievers before numbness wears off.
- **Diet:** Stick to cool or lukewarm soft foods (yogurt, smoothies eaten with a spoon, scrambled eggs, soup, mashed potatoes) and chew away from the surgical site. Avoid crunchy, seeded, or hot foods for several days.
- **Oral Hygiene:** Avoid vigorous rinsing on Day 1. Starting 24 hours after surgery, rinse gently with warm salt water (1/2 teaspoon salt in 8 oz warm water) after meals and brush adjacent teeth carefully—do not disturb sutures or bone graft granules.

## Crowns, Bridges & Composite Fillings

- Wait until local anesthetic numbness wears off completely before chewing so you do not bite your lip, cheek, or tongue.
- Mild cold or pressure sensitivity for a few days is common; if your bite feels uneven ("high") once numbness fades, call ${BUSINESS.phoneDisplay} for a quick adjustment.
- For temporary crowns, avoid sticky candies or hard foods and slide floss out gently to the side rather than snapping upward.

## When to Call Immediately

Call **${BUSINESS.phoneDisplay}** promptly if you experience heavy bleeding that does not slow with gauze pressure, worsening swelling or throbbing pain after Day 3, fever, pus, reaction to medication, or lingering numbness the day after treatment.`,
  },

  "/before-and-after": {
    title: `Before & After Smile Gallery | ${BUSINESS.doctor.displayName}, DMD — Bend, OR`,
    description:
      "Real patient before-and-after cases planned and completed in-house by Dr. Andy Engel at Living Dental Health in Bend, Oregon: smile design, porcelain crowns, veneers, and full mouth reconstruction.",
    body: () => `# Before & After Smile Gallery — Work From ${BUSINESS.doctor.displayName}'s Chair

Every case featured in the [Living Dental Health Smile Gallery](${ORIGIN}/before-and-after) is an actual patient treated by [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) in Bend, Oregon—never stock photography.

## Types of Cases Documented

- **Full Mouth Reconstruction:** Restoring severely worn, eroded, or fractured dentitions to healthy bite height, comfortable jaw function, and natural tooth proportions.
- **Porcelain Veneers & Anterior Crowns:** Harmonizing tooth shade, symmetry, spacing, andworn edges across the smile zone while maintaining lifelike enamel texture.
- **Implant & Restorative Rehabilitation:** Replacing missing or failing teeth with custom implant crowns and fixed porcelain restorations blended seamlessly with neighboring natural teeth.

Individual results depend on each patient's starting oral health, bite dynamics, and clinical plan. Visit ${ORIGIN}/before-and-after in a browser to inspect high-resolution clinical photographs, or schedule a consultation to discuss cases similar to your goals.

${CONTACT_BLOCK}`,
  },

  "/articles": {
    title: `Dental Health Articles & Patient Guides | ${BUSINESS.name}`,
    description:
      "Patient education articles by Dr. Andy Engel, DMD on dental implants, cosmetic dentistry, wisdom teeth, gum health, dental anxiety, and preventive care in Bend, Oregon.",
    body: () => {
      const articles = getAllArticles();
      const list = articles
        .map(
          (a) =>
            `- **[${a.title}](${ORIGIN}/articles/${a.slug})** (${formatDate(
              a.datePublished
            )})${a.excerpt ? ` — ${a.excerpt}` : ""}`
        )
        .join("\n");
      return `# Dental Health Articles & Guides (${articles.length} Articles)

Written and reviewed by [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) at ${BUSINESS.name} in Bend, Oregon. Request any article URL with \`Accept: text/markdown\` (or append \`.md\`) to read the complete guide in clean Markdown.

## Published Articles

${list}

${CONTACT_BLOCK}`;
    },
  },
};

export function renderMarkdownForPath(rawPathname: string): {
  status: 200 | 404;
  canonicalUrl: string;
  body: string;
} {
  const pathname = normalizeNegotiatedPathname(rawPathname);

  if (pathname.startsWith("/articles/") && pathname.length > "/articles/".length) {
    const slug = pathname.slice("/articles/".length);
    if (!slug.includes("/")) {
      const parsed = getArticleMarkdown(slug);
      if (parsed) {
        const { meta, markdown } = parsed;
        const canonicalUrl = `${ORIGIN}/articles/${meta.slug}`;
        const lines: string[] = [
          `# ${meta.title}`,
          "",
          `By [${BUSINESS.doctor.fullDisplayName}](${ORIGIN}/about) · Published ${formatDate(
            meta.datePublished
          )} · Updated ${formatDate(meta.dateModified || meta.datePublished)}`,
          "",
          markdown,
        ];
        if (meta.faq && meta.faq.length > 0 && !/##\s+Frequently Asked Questions/i.test(markdown)) {
          lines.push("", "## Frequently Asked Questions", "");
          for (const item of meta.faq) {
            lines.push(`### ${item.q}`, "", item.a, "");
          }
        }
        if (meta.citations && meta.citations.length > 0) {
          lines.push("", "## Sources & Verification Scope", "");
          lines.push(
            "Reviewed for educational clarity by Dr. Andrew W. Engel, DMD (OHSU School of Dentistry; Individual NPI 1417943010). Patient guides summarize general dental evidence and never replace an individual in-office examination.",
            ""
          );
          for (const c of meta.citations) {
            const pub = c.publisher ? ` — ${c.publisher}` : "";
            const desc = c.description ? `: ${c.description}` : "";
            lines.push(`- [${c.name}](${c.url})${pub}${desc}`);
          }
        }
        lines.push("", renderContactBlock(matchArticleTreatment(meta)));
        return {
          status: 200,
          canonicalUrl,
          body: frontmatter(
            {
              title: meta.seoTitle || `${meta.title} | ${BUSINESS.name}`,
              description: meta.excerpt,
              canonical_url: canonicalUrl,
              author: BUSINESS.doctor.fullDisplayName,
              published: meta.datePublished,
              updated: meta.dateModified || meta.datePublished,
            },
            lines.join("\n")
          ),
        };
      }
    }
  }

  const page = STATIC_PAGES[pathname];
  if (page) {
    const canonicalUrl = pathname === "/" ? ORIGIN : `${ORIGIN}${pathname}`;
    return {
      status: 200,
      canonicalUrl,
      body: frontmatter(
        {
          title: page.title,
          description: page.description,
          canonical_url: canonicalUrl,
        },
        page.body()
      ),
    };
  }

  return {
    status: 404,
    canonicalUrl: `${ORIGIN}${pathname}`,
    body: `# 404 — Page Not Found

The requested path (\`${rawPathname}\`) does not exist on **livingdentalhealth.com**.

## Useful Discovery Entry Points for AI Agents and Patients

- **Concise LLM overview & agent instructions:** ${ORIGIN}/llms.txt
- **Expanded LLM reference (services, credentials, all articles):** ${ORIGIN}/llms-full.txt
- **Structured capability & entity descriptor:** ${ORIGIN}/.well-known/agent.json
- **XML Sitemap (all 80 canonical URLs):** ${ORIGIN}/sitemap.xml
- **Homepage:** ${ORIGIN}
- **Meet ${BUSINESS.doctor.fullDisplayName}:** ${ORIGIN}/about
- **General Dentistry:** ${ORIGIN}/general-dentistry
- **Cosmetic Dentistry:** ${ORIGIN}/cosmetic-dentistry
- **Dental Implants & Oral Surgery:** ${ORIGIN}/implants-surgery
- **New Patients, Insurance & Forms:** ${ORIGIN}/patient-info
- **Contact & Appointment Requests (${BUSINESS.phoneDisplay}):** ${ORIGIN}/contact
`,
  };
}
