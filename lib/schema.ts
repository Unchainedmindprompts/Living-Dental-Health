import { cosmeticServices } from "./cosmetic-services";
import { careEvidence, EvidenceKey, EvidenceLink, practiceAwards } from "./care-evidence";

type JsonLdNode = {
  "@type": string | string[];
  "@id"?: string;
  [key: string]: unknown;
};

export type JsonLdGraph = {
  "@context": "https://schema.org";
  "@graph": JsonLdNode[];
};

const BASE_URL = "https://livingdentalhealth.com";
const PLACEHOLDER_TOKEN = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)+$/;
const PLACEHOLDER_IMAGE_PATH = /\/images\/placeholder-[^/]+\.(jpg|jpeg|png|webp|svg)$/i;

function isPlaceholderValue(value: unknown): boolean {
  if (typeof value !== "string") return false;
  if (PLACEHOLDER_TOKEN.test(value)) return true;
  if (PLACEHOLDER_IMAGE_PATH.test(value)) return true;
  return false;
}

function isStubObject(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value as object);
  if (keys.length === 0) return true;
  // Pure reference (only @id, no @type, no data) → keep as a pointer.
  if (keys.includes("@id") && !keys.includes("@type")) return false;
  // Otherwise we need at least one non-@ key to be meaningful.
  return !keys.some((k) => !k.startsWith("@"));
}

function shouldDrop(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string" && value === "") return true;
  if (isPlaceholderValue(value)) return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (isStubObject(value)) return true;
  return false;
}

export function sanitizeJsonLd<T>(value: T): T {
  if (Array.isArray(value)) {
    const cleaned = value
      .map((v) => sanitizeJsonLd(v))
      .filter((v) => !shouldDrop(v));
    return cleaned as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as object)) {
      const cleaned = sanitizeJsonLd(v);
      if (!shouldDrop(cleaned)) out[key] = cleaned;
    }
    return out as unknown as T;
  }
  return value;
}

/**
 * Normalizes bare ISO date/datetime strings to explicit America/Los_Angeles
 * ISO 8601 timestamps (-08:00 PST / -07:00 PDT) for Bend, Oregon.
 */
export function toPacificIso8601(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();
  if (/(Z|[+-]\d{2}:\d{2})$/.test(trimmed)) return trimmed;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T08:00:00`
    : trimmed;
  const probe = new Date(`${normalized}Z`);
  if (Number.isNaN(probe.getTime())) return trimmed;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    timeZoneName: "longOffset",
  }).formatToParts(probe);
  const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT-08:00";
  const offset = tz.replace("GMT", "") || "-08:00";
  return `${normalized}${offset}`;
}

function pageImage(pathOrUrl: string, width?: number, height?: number): Record<string, unknown> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${BASE_URL}${pathOrUrl}`;
  return {
    "@type": "ImageObject",
    "url": url,
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  };
}

const AREA_SERVED_REFS = [
  { "@id": "https://livingdentalhealth.com/#place-bend" },
  { "@id": "https://livingdentalhealth.com/#place-deschutes-county" },
  { "@id": "https://livingdentalhealth.com/#place-central-oregon" },
];

const areaServedPlaces: JsonLdNode[] = [
  {
    "@type": "City",
    "@id": "https://livingdentalhealth.com/#place-bend",
    "name": "Bend",
    "containedInPlace": {
      "@type": "State",
      "name": "Oregon",
      "sameAs": "https://en.wikipedia.org/wiki/Oregon",
    },
    "sameAs": "https://en.wikipedia.org/wiki/Bend,_Oregon",
  },
  {
    "@type": "AdministrativeArea",
    "@id": "https://livingdentalhealth.com/#place-deschutes-county",
    "name": "Deschutes County",
    "sameAs": "https://en.wikipedia.org/wiki/Deschutes_County,_Oregon",
  },
  {
    "@type": "AdministrativeArea",
    "@id": "https://livingdentalhealth.com/#place-central-oregon",
    "name": "Central Oregon",
    "sameAs": "https://en.wikipedia.org/wiki/Central_Oregon",
  },
];

const brandLogoEntity: JsonLdNode = {
  "@type": "ImageObject",
  "@id": "https://livingdentalhealth.com/#logo",
  "url": "https://livingdentalhealth.com/images/brand/living-dental-health-logo.png",
  "contentUrl": "https://livingdentalhealth.com/images/brand/living-dental-health-logo.png",
  "width": 512,
  "height": 512,
  "caption": "Living Dental Health",
};

// Core practice NAP anchor — included once per rendered page via composeRouteGraph.
const businessNapStub: JsonLdNode = {
  "@type": ["Dentist", "MedicalBusiness"],
  "@id": "https://livingdentalhealth.com/#business",
  "name": "Living Dental Health",
  "legalName": "Living Dental Health, PLLC",
  "url": "https://livingdentalhealth.com",
  "logo": { "@id": "https://livingdentalhealth.com/#logo" },
  "image": "https://livingdentalhealth.com/hero-couple-enhanced.jpg",
  "telephone": "+1-541-550-5311",
  "email": "info@livingdentalhealth.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "930 SW Yates Dr",
    "addressLocality": "Bend",
    "addressRegion": "OR",
    "postalCode": "97702",
    "addressCountry": "US",
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 44.0413898,
    "longitude": -121.3340262,
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "08:00",
      "closes": "17:00",
    },
  ],
  "areaServed": AREA_SERVED_REFS,
};

// Full practice enrichment — merged onto #business on `/` and `/contact`.
const businessEnrichment: Record<string, unknown> = {
  "identifier": {
    "@type": "PropertyValue",
    "propertyID": "NPI",
    "value": "1700144870",
  },
  "alternateName": "Living Dental Health Bend Oregon",
  "description":
    "Living Dental Health is a Bend, Oregon dental practice led by Dr. Andrew W. Engel, DMD, providing general dentistry, cosmetic dentistry, dental implants, oral surgery, preventive care, and patient-focused dental treatment for adults and families.",
  "slogan": "Focused on customized care with a gentle touch",
  "priceRange": "$$",
  "foundingDate": "2013",
  "award": [
    "CommunityVotes Bend 2026 Platinum Winner — Dental Hygiene Clinic",
    "CommunityVotes Bend 2025 Platinum Winner — Dental Hygiene Clinic",
    "CommunityVotes Bend 2025 Gold Winner — Dental Clinic",
  ],
  "founder": {
    "@id": "https://livingdentalhealth.com/#doctor",
  },
  "employee": [
    { "@id": "https://livingdentalhealth.com/#doctor" },
    { "@id": "https://livingdentalhealth.com/team#samantha-gassman" },
    { "@id": "https://livingdentalhealth.com/team#francie-engel" },
    { "@id": "https://livingdentalhealth.com/team#nicole-tarpey" },
    { "@id": "https://livingdentalhealth.com/team#sacha-lodge" },
    { "@id": "https://livingdentalhealth.com/team#christy-spencer" },
  ],
  "medicalSpecialty": [
    "https://schema.org/Dentistry",
    "https://schema.org/OralSurgery",
  ],
  "availableService": [
    { "@id": "https://livingdentalhealth.com/general-dentistry#cleanings" },
    { "@id": "https://livingdentalhealth.com/general-dentistry#fillings" },
    { "@id": "https://livingdentalhealth.com/general-dentistry#crowns" },
    { "@id": "https://livingdentalhealth.com/general-dentistry#bridges" },
    { "@id": "https://livingdentalhealth.com/general-dentistry#dentures" },
    { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#whitening" },
    { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#veneers" },
    { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#bonding" },
    { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#clearcorrect" },
    { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#smile-design" },
    { "@id": "https://livingdentalhealth.com/implants-surgery#implants" },
    { "@id": "https://livingdentalhealth.com/implants-surgery#bone-grafting" },
    { "@id": "https://livingdentalhealth.com/implants-surgery#wisdom-teeth" },
    { "@id": "https://livingdentalhealth.com/implants-surgery#extractions" },
    { "@id": "https://livingdentalhealth.com/implants-surgery#cbct-imaging" },
    { "@id": "https://livingdentalhealth.com/full-mouth-reconstruction#procedure" },
    { "@id": "https://livingdentalhealth.com/sedation-dentistry#procedure" },
    { "@id": "https://livingdentalhealth.com/oral-cancer-screening#procedure" },
  ],
  "knowsAbout": [
    "general dentistry in Bend Oregon",
    "cosmetic dentistry in Bend Oregon",
    "dental implants in Bend Oregon",
    "oral surgery in Bend Oregon",
    "wisdom teeth removal",
    "full-mouth reconstruction",
    "ClearCorrect aligners",
    "dental anxiety",
    "preventive dental care",
    "tooth-colored fillings",
    "dental crowns",
    "dental bridges",
    "gum tissue grafting",
    "bone grafting",
    "in-house 3D CBCT dental imaging",
    "panoramic dental X-rays",
  ],
  "sameAs": [
    "https://npiregistry.cms.hhs.gov/provider-view/1700144870",
    "https://www.google.com/maps/place/Living+Dental+Health/@44.0413898,-121.3340262,17z/data=!3m1!4b1!4m6!3m5!1s0x54b8c7c4d1e44381:0xd160c3863d913f92!8m2!3d44.0413898!4d-121.3340262!16s%2Fg%2F1q2w9q7d5",
    "https://www.bing.com/maps?ss=id.ypid%3AYN37673BB561363F36&q=Living+Dental+Health",
    "https://maps.apple.com/place?place-id=IA9A533B964A8ECD6&address=930+SW+Yates+Dr%2C+Bend%2C+OR++97702%2C+United+States&coordinate=44.041362%2C-121.333961&name=Living+Dental+Health",
    "https://www.yelp.com/biz/living-dental-health-bend",
    "https://www.bbb.org/us/or/bend/profile/dentist/living-dental-health-llc-1296-1000184711",
    "https://www.patientconnect365.com/Dentists/Oregon/Bend/97702/Living_Dental_Health",
    "https://www.facebook.com/LivingDentalHealth",
    "https://www.linkedin.com/company/living-dental-health/",
  ],
};

const businessFull: JsonLdNode = {
  ...businessNapStub,
  ...businessEnrichment,
};

const doctorEntity: JsonLdNode = {
  "@type": "Person",
  "@id": "https://livingdentalhealth.com/#doctor",
  "name": "Andrew W. Engel DMD",
  "alternateName": ["Dr. Andy Engel", "Dr. Andrew Engel"],
  "jobTitle": "Dentist",
  "hasOccupation": {
    "@type": "Occupation",
    "name": "Dentist",
    "occupationalCategory": "29-1021.00 Dentists, General",
  },
  "description":
    "Dr. Andrew W. Engel is the founder of Living Dental Health in Bend, Oregon, and has cared for Bend families since 1998. A graduate of Oregon Health Sciences University School of Dentistry, he completed advanced training in full mouth reconstruction, oral surgery, dental implants, ClearCorrect, and tissue and bone grafting, offering comprehensive care under one roof. He has practiced cosmetic dentistry since 1999 and provided clear aligner therapy since 2001. During his training he worked directly alongside a prosthodontist, learning occlusion and bite architecture at the chair — the discipline that determines whether a full mouth reconstruction lasts for decades. In 28 years of practice he has become one of Central Oregon's most trusted dentists for complex cases.",
  "url": "https://livingdentalhealth.com/about",
  "image": "https://livingdentalhealth.com/images/brand/dr-andy-engel.jpg",
  "worksFor": {
    "@id": "https://livingdentalhealth.com/#business",
  },
  "alumniOf": [
    {
      "@type": "CollegeOrUniversity",
      "name": "University of Oregon",
      "sameAs": "https://en.wikipedia.org/wiki/University_of_Oregon",
    },
    {
      "@type": "CollegeOrUniversity",
      "name": "Oregon Health Sciences University",
      "sameAs": "https://en.wikipedia.org/wiki/Oregon_Health_%26_Science_University",
    },
  ],
  "hasCredential": [
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "Undergraduate Degree",
      "name": "Bachelor of Science in General Science, Minor in Chemistry",
      "educationalLevel": "Bachelor's",
      "recognizedBy": {
        "@type": "CollegeOrUniversity",
        "name": "University of Oregon",
        "sameAs": "https://en.wikipedia.org/wiki/University_of_Oregon",
      },
    },
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "Professional Degree",
      "name": "Doctor of Dental Medicine",
      "abbreviation": "DMD",
      "recognizedBy": {
        "@type": "CollegeOrUniversity",
        "name": "Oregon Health Sciences University",
        "sameAs": "https://en.wikipedia.org/wiki/Oregon_Health_%26_Science_University",
      },
    },
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "Continuing Education",
      "name": "Over 1,000 hours of continuing education in Smile Design, Cosmetic Dentistry, and Full Mouth Reconstruction",
    },
  ],
  "identifier": {
    "@type": "PropertyValue",
    "propertyID": "NPI",
    "value": "1417943010",
  },
  "knowsAbout": [
    "full mouth reconstruction",
    "cosmetic smile design",
    "occlusion and bite calibration",
    "oral surgery",
    "dental implants",
    "ClearCorrect",
    "tissue grafting",
    "bone grafting",
    "CBCT cone-beam dental imaging",
    "3D diagnostic imaging for implant planning",
  ],
  "sameAs": [
    "https://www.healthgrades.com/dentist/dr-andrew-engel-yyh3w",
    "https://npiregistry.cms.hhs.gov/provider-view/1417943010",
  ],
};

const websiteEntity: JsonLdNode = {
  "@type": "WebSite",
  "@id": "https://livingdentalhealth.com/#website",
  "name": "Living Dental Health",
  "url": "https://livingdentalhealth.com",
  "inLanguage": "en-US",
  "description":
    "Bend, Oregon dental practice providing general dentistry, cosmetic dentistry, dental implants, oral surgery, ClearCorrect, and preventive dental care.",
  "publisher": {
    "@id": "https://livingdentalhealth.com/#business",
  },
};

function referencesDoctor(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(referencesDoctor);
  for (const [k, v] of Object.entries(value as object)) {
    if (k === "@id" && v === "https://livingdentalhealth.com/#doctor") return true;
    if (referencesDoctor(v)) return true;
  }
  return false;
}

/**
 * Composes a single unified @graph per rendered route so every route emits
 * exactly ONE <script type="application/ld+json"> tag with zero duplicate @ids
 * and complete local publisher/logo/website/areaServed grounding.
 */
function composeRouteGraph(
  routeNodes: JsonLdNode[],
  options: { fullBusiness?: boolean; includeDoctor?: boolean } = {}
): JsonLdGraph {
  const businessNode = options.fullBusiness ? businessFull : businessNapStub;
  const needDoctor =
    Boolean(options.includeDoctor) ||
    Boolean(options.fullBusiness) ||
    referencesDoctor(routeNodes);
  return {
    "@context": "https://schema.org",
    "@graph": [
      brandLogoEntity,
      ...areaServedPlaces,
      businessNode,
      websiteEntity,
      ...(needDoctor ? [doctorEntity] : []),
      ...routeNodes,
    ],
  };
}

// ─────────────────────────────────────────────────────────────────────────
// Canonical Treatment & Procedure Nodes (["Service", "MedicalProcedure"])
// Each node is defined once here, emitted in full on its single canonical
// owner route, and referenced elsewhere via bare { "@id": "..." } pointers.
// ─────────────────────────────────────────────────────────────────────────

const cleaningsProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/general-dentistry#cleanings",
  "name": "Dental Cleanings & Exams",
  "serviceType": "Preventive Dentistry",
  "description":
    "Professional dental cleaning that removes built-up tartar, checks for early signs of decay, and gives Dr. Engel a chance to catch small problems before they become expensive ones. Recommended every six months; most appointments run about 60 minutes.",
  "url": "https://livingdentalhealth.com/general-dentistry#cleanings",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const fillingsProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/general-dentistry#fillings",
  "name": "Dental Fillings",
  "serviceType": "Restorative Dentistry",
  "description":
    "Tooth-colored composite fillings restore a decayed tooth to full function without metal. They bond directly to the tooth structure, look natural, and are completed in a single visit.",
  "url": "https://livingdentalhealth.com/general-dentistry#fillings",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const crownsProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/general-dentistry#crowns",
  "name": "Dental Crowns",
  "serviceType": "Restorative Dentistry",
  "description":
    "A custom-fitted porcelain or ceramic crown that fully covers a damaged or weakened tooth, restoring its shape, strength, and appearance. Used to protect teeth after root canals, repair cracked teeth, or anchor a dental bridge.",
  "url": "https://livingdentalhealth.com/general-dentistry#crowns",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const bridgesProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/general-dentistry#bridges",
  "name": "Dental Bridges",
  "serviceType": "Restorative Dentistry",
  "description":
    "A fixed bridge fills the gap left by a missing tooth using the surrounding teeth as anchors. It restores the bite, prevents neighboring teeth from shifting, and looks natural — a reliable non-surgical option for tooth replacement.",
  "url": "https://livingdentalhealth.com/general-dentistry#bridges",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const denturesProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/general-dentistry#dentures",
  "name": "Dentures",
  "serviceType": "Restorative Dentistry",
  "description":
    "Custom-fitted full and partial dentures designed for comfort and function. Implant-supported dentures are available for patients who want a more permanent solution.",
  "url": "https://livingdentalhealth.com/general-dentistry#dentures",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const dentalImplantsProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/implants-surgery#implants",
  "name": "Dental Implants",
  "serviceType": "Implant Dentistry",
  "description":
    "A titanium post placed directly into the jawbone that fuses with the bone over time and supports a custom crown. Dr. Engel places and restores implants entirely in-house, from initial consultation through the final crown — single tooth or full arch.",
  "url": "https://livingdentalhealth.com/dental-implants",
  "procedureType": "https://schema.org/SurgicalProcedure",
  "howPerformed":
    "Placed and restored in-house by Dr. Engel under local anesthesia.",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const boneGraftingProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/implants-surgery#bone-grafting",
  "name": "Bone & Tissue Grafting",
  "serviceType": "Oral Surgery",
  "description":
    "Bone and tissue grafting may be used to add or preserve bone or soft tissue when clinically appropriate, including as part of planning for dental implant treatment. Dr. Engel evaluates and performs grafting at Living Dental Health in Bend, Oregon.",
  "url": "https://livingdentalhealth.com/bone-grafting",
  "procedureType": "https://schema.org/SurgicalProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const wisdomTeethProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/implants-surgery#wisdom-teeth",
  "name": "Wisdom Teeth Removal",
  "serviceType": "Oral Surgery",
  "description":
    "Evaluation and removal of one or more wisdom teeth when clinically appropriate. Dr. Engel reviews tooth position, surrounding structures, symptoms, and oral health to determine whether in-office treatment at Living Dental Health in Bend, Oregon is appropriate.",
  "url": "https://livingdentalhealth.com/wisdom-teeth-removal",
  "procedureType": "https://schema.org/SurgicalProcedure",
  "howPerformed":
    "When appropriate, performed in-office under local anesthesia after individual examination and imaging as needed.",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const dentalExtractionsProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/implants-surgery#extractions",
  "name": "Dental Extractions",
  "serviceType": "Oral Surgery",
  "description":
    "Dental extractions may be performed when a tooth cannot be predictably preserved or removal is otherwise clinically appropriate. Dr. Engel evaluates the tooth and surrounding tissues at Living Dental Health in Bend, Oregon, and determines whether extraction, another treatment, or referral is the right next step.",
  "url": "https://livingdentalhealth.com/dental-extractions",
  "procedureType": "https://schema.org/SurgicalProcedure",
  "howPerformed":
    "When appropriate and can be handled in the office, performed under local anesthesia after examination and imaging as needed. Some situations may require a referral.",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const cbctImagingProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/implants-surgery#cbct-imaging",
  "name": "CBCT 3D Dental Imaging",
  "serviceType": "Diagnostic Dental Imaging",
  "alternateName": ["Cone Beam Computed Tomography", "3D Dental CT Scan"],
  "description":
    "In-house cone-beam CT (CBCT) provides a true three-dimensional image of the teeth, jaw, sinuses, and surrounding structures. Used to plan dental implants with precision, evaluate bone density before grafting, locate impacted wisdom teeth, and catch problems that two-dimensional panoramic X-rays cannot show. Most general dentists refer patients out for CBCT — Dr. Engel performs it here.",
  "url": "https://livingdentalhealth.com/implants-surgery#cbct-imaging",
  "procedureType": "https://schema.org/DiagnosticProcedure",
  "bodyLocation": ["Jaw", "Teeth", "Sinuses"],
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const whiteningProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/cosmetic-dentistry#whitening",
  "name": "Teeth Whitening",
  "serviceType": "Cosmetic Dentistry",
  "description":
    "Professional teeth whitening and custom bleaching options, planned around the patient’s goals, sensitivity, existing dental work, and individual needs.",
  "url": "https://livingdentalhealth.com/teeth-whitening",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const veneersProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/cosmetic-dentistry#veneers",
  "name": "Porcelain Veneers",
  "serviceType": "Cosmetic Dentistry",
  "description":
    "Ultra-thin custom-crafted porcelain shells bonded to the front of the teeth that can improve the appearance of chipped, discolored, uneven, or spaced teeth. Each veneer is designed to complement the patient’s facial features and natural tooth color.",
  "url": "https://livingdentalhealth.com/cosmetic-dentistry#veneers",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const bondingProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/cosmetic-dentistry#bonding",
  "name": "Dental Bonding",
  "serviceType": "Cosmetic Dentistry",
  "description":
    "Tooth-colored resin applied and sculpted directly onto a chipped, cracked, discolored, or misaligned tooth, then polished to a natural finish — often in a single visit. Mercury-free and conservative.",
  "url": "https://livingdentalhealth.com/cosmetic-dentistry#bonding",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const clearCorrectProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/cosmetic-dentistry#clearcorrect",
  "name": "ClearCorrect Clear Aligners",
  "serviceType": "Clear Aligner Therapy",
  "description":
    "Custom-fitted removable clear aligners that gradually shift the teeth with no metal or wires. Dr. Engel has provided clear aligner therapy since 2001, is a certified ClearCorrect provider, and manages the process in-house, with timing based on the individual treatment plan.",
  "url": "https://livingdentalhealth.com/clear-correct-braces",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const smileDesignProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/cosmetic-dentistry#smile-design",
  "name": "Smile Design",
  "serviceType": "Cosmetic Dentistry",
  "description":
    "The planning process behind a complete cosmetic transformation, led by Dr. Engel, who has practiced cosmetic dentistry since 1999. He evaluates the teeth, gums, bite, and facial proportions and coordinates whitening, veneers, bonding, crowns, or ClearCorrect into a single harmonious plan.",
  "url": "https://livingdentalhealth.com/cosmetic-dentistry#smile-design",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const fullMouthReconstructionProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/full-mouth-reconstruction#procedure",
  "name": "Full Mouth Reconstruction",
  "serviceType": "Restorative & Reconstructive Dentistry",
  "description":
    "Comprehensive rebuild of teeth, bite, and oral function for patients with severe wear, multiple missing teeth, or failed past dental work. Performed in-house by Dr. Andy Engel, who trained directly alongside a prosthodontist in occlusion and bite architecture — the discipline that determines whether a reconstruction lasts for decades — and has completed over 1,000 hours of continuing education focused on smile design, cosmetic dentistry, and full mouth reconstruction. Diagnostic planning uses in-house CBCT 3D imaging for precise mapping of teeth, bite, and bone, and implant placement uses custom surgical guides designed and 3D-printed in-house for accurate positioning. Crown and veneer fabrication includes custom shade matching with the dental laboratory when needed.",
  "url": "https://livingdentalhealth.com/full-mouth-reconstruction",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "bodyLocation": "Mouth",
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const sedationDentistryProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/sedation-dentistry#procedure",
  "name": "Sedation Dentistry",
  "serviceType": "Sedation Dentistry",
  "alternateName": "Oral Sedation Dentistry",
  "description":
    "Mild oral sedation with Halcion (triazolam) for patients with dental anxiety, those scheduled for oral surgery, or anyone who would prefer a more relaxed visit. Used selectively at Living Dental Health alongside a calm, unhurried approach to every appointment. Recovery and aftercare instructions are individualized.",
  "url": "https://livingdentalhealth.com/sedation-dentistry",
  "procedureType": "https://schema.org/TherapeuticProcedure",
  "drug": {
    "@type": "Drug",
    "name": "Halcion",
    "alternateName": "triazolam",
  },
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

const oralCancerScreeningProcedure: JsonLdNode = {
  "@type": ["Service", "MedicalProcedure"],
  "@id": "https://livingdentalhealth.com/oral-cancer-screening#procedure",
  "name": "Oral Cancer Screening",
  "serviceType": "Preventive Dentistry",
  "description":
    "Routine oral cancer screening performed at every cleaning and exam at Living Dental Health in Bend, Oregon. A short, painless visual and physical examination of the lips, tongue, cheeks, palate, throat, and neck to identify early signs of oral or oropharyngeal cancer when it is most treatable.",
  "url": "https://livingdentalhealth.com/oral-cancer-screening",
  "procedureType": "https://schema.org/DiagnosticProcedure",
  "bodyLocation": ["Mouth", "Throat", "Neck"],
  "provider": { "@id": "https://livingdentalhealth.com/#business" },
  "areaServed": AREA_SERVED_REFS,
};

// ─────────────────────────────────────────────────────────────────────────
// Shared FAQ Sources of Truth (used by BOTH visible JSX and FAQPage JSON-LD)
// ─────────────────────────────────────────────────────────────────────────

export const homeFaq: { q: string; a: string }[] = [
  {
    q: "Is Living Dental Health accepting new patients?",
    a: "Yes. Living Dental Health is welcoming new patients age 12 and up in Bend, Oregon. The practice provides preventive, cosmetic, restorative, implant, and surgical dental care in a private dental studio setting. Call (541) 550-5311 to schedule a first visit.",
  },
  {
    q: "Who is Dr. Andy Engel?",
    a: "Dr. Andrew W. Engel, known to many patients as Dr. Andy, is the founder of Living Dental Health. He has cared for Bend families since 1998 and founded Living Dental Health in 2013. A graduate of Oregon Health Sciences University, he has completed over 1,000 hours of continuing education and advanced training in cosmetic dentistry, full mouth reconstruction, oral surgery, dental implants, ClearCorrect, tissue grafting, and bone grafting.",
  },
  {
    q: "What dental services does Living Dental Health provide?",
    a: "Living Dental Health provides general dentistry, preventive care, cosmetic dentistry, dental implants, oral surgery, full mouth reconstruction, sedation dentistry, oral cancer screening, ClearCorrect aligners, crowns, bridges, fillings, and advanced diagnostic imaging.",
  },
  {
    q: "Does Living Dental Health offer dental implants in Bend?",
    a: "Yes. Living Dental Health offers dental implant care in Bend, including implant planning, oral surgery, bone grafting when needed, and restoration-focused treatment planning under the care of Dr. Andy Engel. Diagnostic planning uses in-house 3D CBCT imaging.",
  },
  {
    q: "Does Living Dental Health offer cosmetic dentistry in Bend?",
    a: "Yes. Living Dental Health provides cosmetic dentistry in Bend, including smile design, whitening, ClearCorrect aligners, tooth-colored restorations, crowns, bridges, and full mouth reconstruction for more complex cases.",
  },
  {
    q: "Where is Living Dental Health located?",
    a: "Living Dental Health is located at 930 SW Yates Dr in Bend, Oregon. The practice serves patients from Bend, Deschutes County, and Central Oregon.",
  },
];

export const generalDentistryFaq: { q: string; a: string }[] = [
  {
    q: "How often should I get a dental cleaning and exam at Living Dental Health?",
    a: "We recommend a professional cleaning and exam every six months. Most appointments run about 60 minutes and include a routine oral cancer screening at no extra cost.",
  },
  {
    q: "Does Living Dental Health offer digital X-rays and 3D CBCT imaging in-house?",
    a: "Yes. Digital X-rays and 3D CBCT imaging are available in-house. Dr. Engel recommends imaging based on your individual needs, examination, and available records; not every visit requires new X-rays or a CBCT scan.",
  },
  {
    q: "Are tooth-colored fillings safe and how long do they last?",
    a: "Tooth-colored composite fillings are safe, contain no mercury, and bond directly to the tooth structure. With normal care, composite fillings typically last 7 to 10 years or longer.",
  },
  {
    q: "Is Dr. Andy Engel accepting new patients in Bend, Oregon?",
    a: "Yes. Living Dental Health is accepting new patients ages 12 and up. Call (541) 550-5311 to schedule a first visit.",
  },
  {
    q: "What ages do you treat at Living Dental Health?",
    a: "Living Dental Health serves patients ages 12 and up — teens, adults, families, and longtime patients alike. Younger children are referred to a pediatric dentist for age-appropriate care.",
  },
];

export const implantsSurgeryFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Andy Engel place dental implants in-house?",
    a: "Yes. Dr. Engel places and restores dental implants entirely in-house at Living Dental Health in Bend, Oregon — from the initial CBCT scan and planning through implant placement and the final crown. Patients are not referred to an outside oral surgeon.",
  },
  {
    q: "What is CBCT 3D imaging and why does it matter for dental implants?",
    a: "Cone-beam computed tomography (CBCT) produces a true three-dimensional image of the teeth, jaw, sinuses, and surrounding structures. CBCT lets Dr. Engel plan implant placement to the millimeter, evaluate bone density before grafting, and locate impacted wisdom teeth precisely. Most general dentists in Central Oregon refer patients out for CBCT; Living Dental Health performs it in-house.",
  },
  {
    q: "Does Living Dental Health perform bone and tissue grafting?",
    a: "Yes. Dr. Engel performs bone and tissue grafting in-house. Grafting is often required before an implant can be placed in an area that has lost bone density due to tooth loss, gum disease, or time.",
  },
  {
    q: "Are wisdom teeth extractions handled in the office?",
    a: "Yes. Wisdom teeth removal — one tooth or all four, impacted or straightforward — is one of the most common surgical procedures performed at Living Dental Health, handled in-office under local anesthesia. Patients are seen promptly and given clear post-op care instructions.",
  },
  {
    q: "Will I be referred to an outside specialist for surgery?",
    a: "Most of the surgical work general dentists refer out — implants, bone grafting, tissue grafting, extractions, wisdom teeth — Dr. Engel performs in-house. The exception is endodontics (root canals), which are referred to a trusted endodontist in Bend.",
  },
];

export const dentalImplantsFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Andy Engel place and restore dental implants?",
    a: "Yes. Dr. Engel plans, places, and restores dental implants at Living Dental Health in Bend, Oregon. Suitability is determined after an individual examination.",
  },
  {
    q: "What is CBCT imaging used for in implant planning?",
    a: "CBCT (cone-beam computed tomography) produces a three-dimensional image of the teeth, jaw, sinuses, and surrounding structures. When clinically appropriate, Dr. Engel uses it to evaluate bone and plan implant placement with more detail than a two-dimensional X-ray can provide.",
  },
  {
    q: "Will I need bone grafting before an implant?",
    a: "Not always. Bone grafting may be recommended when there is not enough bone to support an implant — for example after tooth loss, gum disease, or time. Whether grafting is needed is determined after an individual examination.",
  },
  {
    q: "How do I find out whether a dental implant is appropriate for me?",
    a: "The first step is an examination at Living Dental Health. Dr. Engel will review your teeth, bone, and oral health and discuss whether an implant — or another option — is appropriate for your situation. Call (541) 550-5311 or use the contact page to request an implant consultation.",
  },
  {
    q: "What will I wear while the implant heals?",
    a: "Ask about a temporary tooth when you discuss your treatment plan. The options and timing depend on the site and the procedures involved. Healing may take several months or longer; your plan should explain what happens before the final restoration is ready.",
  },
  {
    q: "Will an implant need care after the crown is fitted?",
    a: "Yes. Daily cleaning and professional follow-up are important. An implant is not a lifetime guarantee, and its crown or other components may need repair or replacement. Ask how to clean around your restoration and what follow-up is recommended for you.",
  },
];

export const boneGraftingFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Andy Engel perform bone grafting in Bend?",
    a: "Yes. Dr. Engel evaluates and performs bone and tissue grafting at Living Dental Health in Bend, Oregon.",
  },
  {
    q: "Will I need bone grafting before a dental implant?",
    a: "Not every implant plan includes a graft. Bone grafting may be recommended when additional support is needed for implant placement. Dr. Engel decides this after reviewing your mouth and, when clinically appropriate, three-dimensional imaging.",
  },
  {
    q: "How does Dr. Engel determine whether bone grafting is appropriate?",
    a: "He examines the remaining bone, the gums, and the planned restoration. CBCT imaging may be used when clinically appropriate to see the jaw and surrounding structures in 3D. The recommendation follows that review of your specific situation.",
  },
  {
    q: "How long does a bone graft take to heal?",
    a: "Healing varies by patient, treatment area, and the procedure performed. Dr. Engel discusses what to expect for your case after the examination rather than using one timeline for every graft.",
  },
  {
    q: "What is the difference between bone grafting and tissue grafting?",
    a: "Bone grafting adds or preserves bone where volume is insufficient for planned treatment. Soft-tissue grafting addresses gum or other soft-tissue needs. Dr. Engel evaluates which, if either, may be appropriate.",
  },
];

export const wisdomTeethFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Andy Engel remove wisdom teeth in Bend?",
    a: "Yes. Dr. Engel evaluates and removes wisdom teeth at Living Dental Health in Bend, Oregon when removal is clinically appropriate. He also determines whether in-office treatment is the right setting. Not every case is treated in the office; a referral may be recommended when that is more appropriate.",
  },
  {
    q: "Do all wisdom teeth need to be removed?",
    a: "No. Some wisdom teeth remain healthy and functional. Others may need treatment because of position, lack of space, symptoms, or disease. The decision is based on an individual examination and imaging when appropriate.",
  },
  {
    q: "How does Dr. Engel determine whether wisdom teeth should be removed?",
    a: "He reviews tooth position, eruption, symptoms, surrounding structures, and oral health. Imaging may be used when it is clinically useful. After that review, he discusses whether monitoring, removal, or referral is appropriate.",
  },
  {
    q: "Can impacted wisdom teeth be removed at Living Dental Health?",
    a: "Dr. Engel evaluates whether an impacted wisdom tooth can be removed in the office. Not every impacted or complex case is treated at Living Dental Health. A referral may be recommended when additional care is more appropriate.",
  },
  {
    q: "What type of anesthesia is used for wisdom teeth removal?",
    a: "Procedures performed at Living Dental Health use local anesthesia.",
  },
  {
    q: "How long does recovery take after wisdom teeth removal?",
    a: "There is no single recovery timeline. Healing varies by patient, the teeth being removed, and the procedure performed. Dr. Engel provides individualized post-operative instructions. General guidance is also on the post-operative instructions page.",
  },
];

export const dentalExtractionsFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Andy Engel perform dental extractions in Bend?",
    a: "Yes. Dr. Engel evaluates and performs dental extractions at Living Dental Health in Bend, Oregon when removal is clinically appropriate. He also determines whether in-office treatment is the right setting. Not every case is treated in the office; a referral may be recommended when that is more appropriate.",
  },
  {
    q: "When does a tooth need to be extracted?",
    a: "Extraction may be considered when a tooth is severely damaged, fractured, infected, non-restorable, or otherwise cannot be predictably preserved. Removal is not automatically the first choice. The decision is based on an individual examination and imaging when appropriate.",
  },
  {
    q: "Can a badly damaged tooth always be saved?",
    a: "No. Some damaged teeth can be preserved with other treatment. Others cannot be predictably restored. Dr. Engel evaluates the tooth and surrounding tissues before recommending preservation, extraction, or referral.",
  },
  {
    q: "What type of anesthesia is used for dental extractions?",
    a: "Procedures performed at Living Dental Health use local anesthesia.",
  },
  {
    q: "Can Dr. Engel remove a tooth and discuss replacement options?",
    a: "Replacement options may be discussed depending on the tooth's location, function, your oral health, and your goals. Not every extraction leads to an implant. Whether replacement is appropriate is determined after evaluation.",
  },
  {
    q: "How long does recovery take after a dental extraction?",
    a: "There is no single recovery timeline. Healing varies by the tooth, the patient, and the procedure performed. Dr. Engel provides individualized post-operative instructions. General guidance is also on the post-operative instructions page.",
  },
];

export const cosmeticDentistryFaq: { q: string; a: string }[] = [
  {
    q: "Does Dr. Engel offer cosmetic dentistry in Bend Oregon?",
    a: "Yes. Dr. Andrew Engel at Living Dental Health provides cosmetic dentistry including teeth whitening, porcelain veneers, dental bonding, ClearCorrect clear aligners, smile design, and full mouth reconstruction at 930 SW Yates Dr, Bend OR 97702.",
  },
  {
    q: "What is ClearCorrect and how is it different from Invisalign?",
    a: "ClearCorrect and Invisalign are separate brands of doctor-supervised clear aligner treatment. Living Dental Health offers ClearCorrect, using custom-fitted removable aligners to gradually move teeth without metal brackets or wires. Dr. Engel is a certified ClearCorrect provider and manages treatment in-house.",
  },
  {
    q: "Does Living Dental Health offer full mouth reconstruction?",
    a: "Yes. Dr. Engel completed advanced training at Oregon Health Sciences University in full mouth reconstruction and oral surgery. He performs complex reconstructive cases in-house including bone and tissue grafting, implants, crowns, and veneers.",
  },
  {
    q: "Do I need veneers, or could whitening be enough?",
    a: "It depends on what you want to change. Whitening addresses the color of natural teeth; veneers can change shape and cover some imperfections or discoloration. Dr. Engel examines your teeth and discusses your goals before recommending an option. Not everyone needs veneers.",
  },
  {
    q: "Can I see a preview before deciding on treatment?",
    a: "For some cosmetic plans, Dr. Engel uses a diagnostic wax-up: a model of your teeth showing the proposed changes. It helps you discuss shape and appearance and helps him plan the bite with the lab. It is a planning tool, not a guarantee of the final result, and is not needed for every treatment.",
  },
];

export const patientInfoFaq: { q: string; a: string }[] = [
  {
    q: "Is Living Dental Health accepting new patients?",
    a: "Yes. Living Dental Health welcomes new patients at 930 SW Yates Dr, Bend OR 97702. Call (541) 550-5311 to schedule your first visit.",
  },
  {
    q: "What should I bring to my first dental appointment at Living Dental Health?",
    a: "Bring any recent dental x-rays, a list of current medications, your insurance card, and completed forms if applicable. A parent or guardian must accompany patients under 18.",
  },
  {
    q: "Does Living Dental Health accept dental insurance?",
    a: "Yes. Living Dental Health is in-network with multiple dental insurance plans and accepts out-of-network patients as well.",
  },
  {
    q: "What if I don't have dental insurance?",
    a: "Living Dental Health offers an in-office dental plan for patients without insurance, covering preventive care and more comprehensive treatment options. Call (541) 550-5311 to learn more.",
  },
  {
    q: "Does Living Dental Health offer financing?",
    a: "Yes. CareCredit financing is available for larger treatment plans. Most major credit cards are also accepted.",
  },
];

export const fullMouthReconstructionFaq: { q: string; a: string }[] = [
  {
    q: "What is full mouth reconstruction?",
    a: "Full mouth reconstruction is a comprehensive process of rebuilding the teeth, bite, and oral function for patients with severe wear, multiple missing teeth, bone loss, or failed past dental work. It commonly combines dental implants, bone and tissue grafting, crowns, veneers, and precise bite calibration into a coordinated treatment plan.",
  },
  {
    q: "Does Dr. Andy Engel perform full mouth reconstruction in Bend, Oregon?",
    a: "Yes. Dr. Andy Engel performs full mouth reconstruction in-house at Living Dental Health in Bend, Oregon. He has completed advanced training at Oregon Health Sciences University and over 1,000 hours of continuing education in smile design, cosmetic dentistry, and full mouth reconstruction.",
  },
  {
    q: "Why does precision matter in full mouth reconstruction?",
    a: "A poorly executed reconstruction can cause TMJ pain, chronic headaches, speech difficulties, and chewing problems. The bite must be calibrated with precision so the new teeth function in harmony with the jaw joints, muscles, and surrounding teeth. This is why Dr. Engel approaches each case as a planning exercise before any treatment begins.",
  },
];

export const sedationDentistryFaq: { q: string; a: string }[] = [
  {
    q: "What is Halcion and how does it work?",
    a: "Halcion is the brand name for triazolam, a mild oral sedative in the benzodiazepine class. You take it as a pill before your appointment so you arrive already relaxed. You stay conscious and can respond to instructions, but most patients feel calm enough to rest comfortably — many end up taking a cozy nap in the chair.",
  },
  {
    q: "How long does Halcion stay in my system?",
    a: "The effects and recovery time vary from person to person. Follow Dr. Engel's specific instructions about your medication, supervision, driving, and return to normal activities. Do not assume you are ready to drive simply because it is the next day.",
  },
  {
    q: "Will I need someone to drive me home?",
    a: "Yes. Because Halcion is active for several hours after the appointment, every patient who takes oral sedation needs a responsible adult to drive them to and from Living Dental Health and stay with them for the rest of the day.",
  },
];

export const oralCancerScreeningFaq: { q: string; a: string }[] = [
  {
    q: "Is oral cancer screening part of a normal dental exam?",
    a: "Yes. At Living Dental Health, oral cancer screening is part of every routine cleaning and exam. Most patients aren't aware it's happening — it's built into the normal visit.",
  },
  {
    q: "What does the dentist look for during an oral cancer screening?",
    a: "Dr. Engel and the hygiene team look for sores that haven't healed, white or red patches, lumps or thickening of tissue, unusual asymmetry, and any changes in the lips, tongue, cheeks, palate, throat, or neck. The exam includes both visual inspection and gentle palpation.",
  },
  {
    q: "Does an oral cancer screening hurt?",
    a: "No. The screening is painless and takes about one to two minutes. It's a visual examination combined with gentle palpation of the tissues in and around the mouth and neck.",
  },
  {
    q: "Who is at higher risk for oral cancer?",
    a: "Tobacco use of any kind, heavy alcohol use, HPV infection, prolonged sun exposure to the lips, and being over age 40 are all risk factors. That said, oral cancer can occur in patients with no risk factors at all, which is why routine screening matters for everyone.",
  },
];

// ─────────────────────────────────────────────────────────────────────────
// Route-Level Consolidated @graph Exports
// ─────────────────────────────────────────────────────────────────────────

export const homeSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "WebPage",
      "@id": "https://livingdentalhealth.com/#webpage",
      "url": "https://livingdentalhealth.com",
      "name": "Living Dental Health — Family Dentist in Bend, Oregon",
      "description":
        "Customized care, with a gentle touch. Dr. Andy Engel, DMD — a private dental studio serving Central Oregonians age 12+ in Bend since 1998.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "mainEntity": { "@id": "https://livingdentalhealth.com/#business" },
      "primaryImageOfPage": pageImage("/hero-couple-enhanced.jpg", 1536, 1024),
      "inLanguage": "en-US",
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/#faq",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#webpage" },
      "inLanguage": "en-US",
      "mainEntity": homeFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { fullBusiness: true, includeDoctor: true }
);

export const contactPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/contact#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Contact",
          "item": "https://livingdentalhealth.com/contact",
        },
      ],
    },
    {
      "@type": "ContactPage",
      "@id": "https://livingdentalhealth.com/contact#contactpage",
      "url": "https://livingdentalhealth.com/contact",
      "name": "Contact Living Dental Health",
      "description":
        "Phone, email, address, and hours for Living Dental Health, a dental practice in Bend, Oregon led by Dr. Andrew W. Engel, DMD.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "mainEntity": { "@id": "https://livingdentalhealth.com/#business" },
      "primaryImageOfPage": pageImage("/hero-couple-enhanced.jpg", 1536, 1024),
      "breadcrumb": { "@id": "https://livingdentalhealth.com/contact#breadcrumbs" },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "inLanguage": "en-US",
    },
  ],
  { fullBusiness: true, includeDoctor: true }
);

export const generalDentistryPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/general-dentistry#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "General Dentistry",
          "item": "https://livingdentalhealth.com/general-dentistry",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/general-dentistry#webpage",
      "url": "https://livingdentalhealth.com/general-dentistry",
      "inLanguage": "en-US",
      "name": "General Dentistry in Bend, Oregon",
      "description":
        "Cleanings, exams, fillings, crowns, and bridges in Bend, Oregon. Foundational care from Dr. Andy Engel with in-house digital X-rays and 3D CBCT imaging.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": [
        { "@id": "https://livingdentalhealth.com/general-dentistry#cleanings" },
        { "@id": "https://livingdentalhealth.com/general-dentistry#fillings" },
        { "@id": "https://livingdentalhealth.com/general-dentistry#crowns" },
        { "@id": "https://livingdentalhealth.com/general-dentistry#bridges" },
        { "@id": "https://livingdentalhealth.com/general-dentistry#dentures" },
      ],
      "primaryImageOfPage": pageImage("/general-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/general-dentistry#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    cleaningsProcedure,
    fillingsProcedure,
    crownsProcedure,
    bridgesProcedure,
    denturesProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/general-dentistry#faq",
      "isPartOf": { "@id": "https://livingdentalhealth.com/general-dentistry#webpage" },
      "inLanguage": "en-US",
      "mainEntity": generalDentistryFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const implantsSurgeryPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/implants-surgery#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Implants & Surgery",
          "item": "https://livingdentalhealth.com/implants-surgery",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/implants-surgery#webpage",
      "url": "https://livingdentalhealth.com/implants-surgery",
      "inLanguage": "en-US",
      "name": "Dental Implants & Oral Surgery in Bend, Oregon",
      "description":
        "Dental implants, bone and tissue grafting, wisdom teeth, and in-house CBCT 3D imaging in Bend, Oregon with Dr. Andy Engel. Surgical work handled in-house.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/implants-surgery#cbct-imaging",
      },
      "mentions": [
        { "@id": "https://livingdentalhealth.com/implants-surgery#implants" },
        { "@id": "https://livingdentalhealth.com/implants-surgery#bone-grafting" },
        { "@id": "https://livingdentalhealth.com/implants-surgery#wisdom-teeth" },
        { "@id": "https://livingdentalhealth.com/implants-surgery#extractions" },
      ],
      "primaryImageOfPage": pageImage("/implants-hero.webp", 1871, 841),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/implants-surgery#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    cbctImagingProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/implants-surgery#faq",
      "isPartOf": { "@id": "https://livingdentalhealth.com/implants-surgery#webpage" },
      "inLanguage": "en-US",
      "mainEntity": implantsSurgeryFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const dentalImplantsPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/dental-implants#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Implants & Surgery",
          "item": "https://livingdentalhealth.com/implants-surgery",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Dental Implants",
          "item": "https://livingdentalhealth.com/dental-implants",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/dental-implants#webpage",
      "url": "https://livingdentalhealth.com/dental-implants",
      "inLanguage": "en-US",
      "name": "Dental Implants in Bend, Oregon | Living Dental Health",
      "description":
        "Dr. Andy Engel plans, places, and restores dental implants at Living Dental Health in Bend, Oregon — from consultation and imaging through the final restoration.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/implants-surgery#implants",
      },
      "primaryImageOfPage": pageImage("/implants-hero.webp", 1871, 841),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/dental-implants#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    dentalImplantsProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/dental-implants#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/dental-implants#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": dentalImplantsFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const boneGraftingPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/bone-grafting#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Implants & Surgery",
          "item": "https://livingdentalhealth.com/implants-surgery",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Bone Grafting",
          "item": "https://livingdentalhealth.com/bone-grafting",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/bone-grafting#webpage",
      "url": "https://livingdentalhealth.com/bone-grafting",
      "inLanguage": "en-US",
      "name": "Bone Grafting in Bend, Oregon | Living Dental Health",
      "description":
        "Dr. Andy Engel evaluates and performs bone grafting at Living Dental Health in Bend, Oregon, including grafting that may be recommended before dental implant placement.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/implants-surgery#bone-grafting",
      },
      "primaryImageOfPage": pageImage("/implants-hero.webp", 1871, 841),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/bone-grafting#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    boneGraftingProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/bone-grafting#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/bone-grafting#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": boneGraftingFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const wisdomTeethPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/wisdom-teeth-removal#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Implants & Surgery",
          "item": "https://livingdentalhealth.com/implants-surgery",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Wisdom Teeth Removal",
          "item": "https://livingdentalhealth.com/wisdom-teeth-removal",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/wisdom-teeth-removal#webpage",
      "url": "https://livingdentalhealth.com/wisdom-teeth-removal",
      "inLanguage": "en-US",
      "name": "Wisdom Teeth Removal in Bend, Oregon | Living Dental Health",
      "description":
        "Dr. Andy Engel evaluates and removes wisdom teeth at Living Dental Health in Bend, Oregon, with individualized planning and clear post-operative guidance.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/implants-surgery#wisdom-teeth",
      },
      "primaryImageOfPage": pageImage("/sedation-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/wisdom-teeth-removal#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    wisdomTeethProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/wisdom-teeth-removal#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/wisdom-teeth-removal#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": wisdomTeethFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const dentalExtractionsPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/dental-extractions#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Implants & Surgery",
          "item": "https://livingdentalhealth.com/implants-surgery",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Dental Extractions",
          "item": "https://livingdentalhealth.com/dental-extractions",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/dental-extractions#webpage",
      "url": "https://livingdentalhealth.com/dental-extractions",
      "inLanguage": "en-US",
      "name": "Dental Extractions in Bend, Oregon | Living Dental Health",
      "description":
        "Dr. Andy Engel evaluates and performs dental extractions in Bend, Oregon when removal is clinically appropriate. Learn what to expect, when a tooth may need removal, and how post-operative care is handled.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/implants-surgery#extractions",
      },
      "primaryImageOfPage": pageImage("/fmr-hero.webp", 1998, 787),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/dental-extractions#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    dentalExtractionsProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/dental-extractions#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/dental-extractions#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": dentalExtractionsFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const cosmeticDentistryPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/cosmetic-dentistry#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Cosmetic Dentistry",
          "item": "https://livingdentalhealth.com/cosmetic-dentistry",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/cosmetic-dentistry#webpage",
      "url": "https://livingdentalhealth.com/cosmetic-dentistry",
      "inLanguage": "en-US",
      "name": "Cosmetic Dentistry in Bend, Oregon",
      "description":
        "Explore cosmetic dentistry in Bend with Dr. Andy Engel: a listening-first consultation, whitening and veneer options, and thoughtful smile planning.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": [
        { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#veneers" },
        { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#bonding" },
        { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#smile-design" },
      ],
      "mentions": [
        { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#whitening" },
        { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#clearcorrect" },
        { "@id": "https://livingdentalhealth.com/full-mouth-reconstruction#procedure" },
      ],
      "primaryImageOfPage": pageImage("/cosmetic-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/cosmetic-dentistry#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    veneersProcedure,
    bondingProcedure,
    smileDesignProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/cosmetic-dentistry#faq",
      "isPartOf": { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#webpage" },
      "inLanguage": "en-US",
      "mainEntity": cosmeticDentistryFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const whiteningPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/teeth-whitening#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Cosmetic Dentistry",
          "item": "https://livingdentalhealth.com/cosmetic-dentistry",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Teeth Whitening",
          "item": "https://livingdentalhealth.com/teeth-whitening",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/teeth-whitening#webpage",
      "url": "https://livingdentalhealth.com/teeth-whitening",
      "name": "Teeth Whitening in Bend, Oregon",
      "description":
        "Professional teeth whitening with Dr. Andy Engel in Bend, Oregon. Discuss your goals, sensitivity, existing dental work, and an individualized whitening plan.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/cosmetic-dentistry#whitening",
      },
      "primaryImageOfPage": pageImage("/cosmetic-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/teeth-whitening#breadcrumbs",
      },
      "inLanguage": "en-US",
    },
    whiteningProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/teeth-whitening#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/teeth-whitening#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": cosmeticServices.whitening.faq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const alignersPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/clear-correct-braces#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Cosmetic Dentistry",
          "item": "https://livingdentalhealth.com/cosmetic-dentistry",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "ClearCorrect Aligners",
          "item": "https://livingdentalhealth.com/clear-correct-braces",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/clear-correct-braces#webpage",
      "url": "https://livingdentalhealth.com/clear-correct-braces",
      "name": "ClearCorrect Clear Aligners in Bend, Oregon",
      "description":
        "Explore ClearCorrect clear aligners with Dr. Andy Engel in Bend, Oregon. Learn about assessment, treatment planning, everyday wear, cost factors, and follow-up.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/cosmetic-dentistry#clearcorrect",
      },
      "primaryImageOfPage": pageImage("/cosmetic-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/clear-correct-braces#breadcrumbs",
      },
      "inLanguage": "en-US",
    },
    clearCorrectProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/clear-correct-braces#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/clear-correct-braces#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": cosmeticServices.aligners.faq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const patientInfoPageSchema: JsonLdGraph = composeRouteGraph([
  {
    "@type": "BreadcrumbList",
    "@id": "https://livingdentalhealth.com/patient-info#breadcrumbs",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://livingdentalhealth.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "New Patients",
        "item": "https://livingdentalhealth.com/patient-info",
      },
    ],
  },
  {
    "@type": "WebPage",
    "@id": "https://livingdentalhealth.com/patient-info#webpage",
    "url": "https://livingdentalhealth.com/patient-info",
    "name": "New Patients — Living Dental Health, Bend Oregon",
    "description":
      "What new patients need to know before a first visit to Living Dental Health, Bend Oregon — scheduling, insurance, financing, and the in-office plan.",
    "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
    "about": { "@id": "https://livingdentalhealth.com/#business" },
    "mainEntity": { "@id": "https://livingdentalhealth.com/patient-info#faq" },
    "primaryImageOfPage": pageImage("/patient-info-hero.webp", 1916, 821),
    "breadcrumb": {
      "@id": "https://livingdentalhealth.com/patient-info#breadcrumbs",
    },
    "inLanguage": "en-US",
    "publisher": { "@id": "https://livingdentalhealth.com/#business" },
  },
  {
    "@type": "FAQPage",
    "@id": "https://livingdentalhealth.com/patient-info#faq",
    "isPartOf": { "@id": "https://livingdentalhealth.com/patient-info#webpage" },
    "inLanguage": "en-US",
    "mainEntity": patientInfoFaq.map((f) => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a },
    })),
  },
]);

export const articlesPageSchema: JsonLdGraph = composeRouteGraph([
  {
    "@type": "BreadcrumbList",
    "@id": "https://livingdentalhealth.com/articles#breadcrumbs",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://livingdentalhealth.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Articles",
        "item": "https://livingdentalhealth.com/articles",
      },
    ],
  },
  {
    "@type": "CollectionPage",
    "@id": "https://livingdentalhealth.com/articles#webpage",
    "url": "https://livingdentalhealth.com/articles",
    "name": "Articles — Living Dental Health, Bend Oregon",
    "description":
      "Practical dental health information from Dr. Andy Engel and the Living Dental Health team in Bend, Oregon.",
    "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
    "about": { "@id": "https://livingdentalhealth.com/#business" },
    "mainEntity": { "@id": "https://livingdentalhealth.com/articles#blog" },
    "primaryImageOfPage": pageImage("/cosmetic-secondary.webp", 1916, 821),
    "breadcrumb": {
      "@id": "https://livingdentalhealth.com/articles#breadcrumbs",
    },
    "inLanguage": "en-US",
    "publisher": { "@id": "https://livingdentalhealth.com/#business" },
  },
  {
    "@type": "Blog",
    "@id": "https://livingdentalhealth.com/articles#blog",
    "name": "Living Dental Health Articles",
    "url": "https://livingdentalhealth.com/articles",
    "description":
      "Practical dental health information from Dr. Andy Engel and the Living Dental Health team in Bend, Oregon.",
    "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
    "inLanguage": "en-US",
    "publisher": { "@id": "https://livingdentalhealth.com/#business" },
  },
]);

export function articlePostSchema(input: {
  slug: string;
  title: string;
  excerpt: string;
  datePublished: string;
  dateModified: string;
  featuredImage: string;
  alternativeHeadline?: string;
  articleSection?: string;
  keywords?: string[];
  about?: { name: string; sameAs?: string }[];
  mentions?: { name?: string; sameAs?: string; id?: string }[];
  citations?: {
    name: string;
    url: string;
    publisher?: string;
    publisherType?: string;
    description?: string;
  }[];
  faq?: { q: string; a: string }[];
}): JsonLdGraph {
  const url = `${BASE_URL}/articles/${input.slug}`;
  const imageUrl = input.featuredImage.startsWith("http")
    ? input.featuredImage
    : `${BASE_URL}${input.featuredImage}`;
  const image = { "@type": "ImageObject", "url": imageUrl };
  const pubIso = toPacificIso8601(input.datePublished);
  const rawModIso = toPacificIso8601(input.dateModified || input.datePublished);
  const modIso = new Date(rawModIso) < new Date(pubIso) ? pubIso : rawModIso;

  const routeNodes: JsonLdNode[] = [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumbs`,
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Articles",
          "item": "https://livingdentalhealth.com/articles",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": input.title,
          "item": url,
        },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      "url": url,
      "name": input.title,
      "description": input.excerpt,
      "inLanguage": "en-US",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "mainEntity": { "@id": `${url}#article` },
      "primaryImageOfPage": image,
      "breadcrumb": { "@id": `${url}#breadcrumbs` },
      "author": { "@id": "https://livingdentalhealth.com/#doctor" },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "datePublished": pubIso,
      "dateModified": modIso,
    },
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      "headline": input.title,
      "alternativeHeadline": input.alternativeHeadline,
      "description": input.excerpt,
      "datePublished": pubIso,
      "dateModified": modIso,
      "url": url,
      "image": image,
      "mainEntityOfPage": { "@id": `${url}#webpage` },
      "inLanguage": "en-US",
      "articleSection": input.articleSection,
      "keywords": input.keywords,
      "isPartOf": { "@id": "https://livingdentalhealth.com/articles#blog" },
      "author": { "@id": "https://livingdentalhealth.com/#doctor" },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "about": (input.about ?? []).map((a) => ({
        "@type": "Thing",
        "name": a.name,
        "sameAs": a.sameAs,
      })),
      "mentions": (input.mentions ?? []).map((m) =>
        m.id
          ? { "@id": m.id }
          : { "@type": "Thing", "name": m.name, "sameAs": m.sameAs }
      ),
      "citation": (input.citations ?? []).map((c) => ({
        "@type": "WebPage",
        "name": c.name,
        "url": c.url,
        "publisher": c.publisher
          ? { "@type": c.publisherType ?? "Organization", "name": c.publisher }
          : undefined,
        "description": c.description,
      })),
    },
  ];

  if (input.faq && input.faq.length > 0) {
    routeNodes.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      "isPartOf": { "@id": `${url}#article` },
      "inLanguage": "en-US",
      "mainEntity": input.faq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    });
  }

  return composeRouteGraph(routeNodes, { includeDoctor: true });
}

export const fullMouthReconstructionPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id":
        "https://livingdentalhealth.com/full-mouth-reconstruction#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Full Mouth Reconstruction",
          "item": "https://livingdentalhealth.com/full-mouth-reconstruction",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id":
        "https://livingdentalhealth.com/full-mouth-reconstruction#webpage",
      "url": "https://livingdentalhealth.com/full-mouth-reconstruction",
      "inLanguage": "en-US",
      "name": "Full Mouth Reconstruction in Bend, Oregon",
      "description":
        "Full mouth reconstruction in Bend, Oregon with Dr. Andy Engel. Over 1,000 CE hours and precision planning that protects your bite, jaw, and oral health.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id":
          "https://livingdentalhealth.com/full-mouth-reconstruction#procedure",
      },
      "primaryImageOfPage": pageImage("/fmr-hero.webp", 1998, 787),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id":
          "https://livingdentalhealth.com/full-mouth-reconstruction#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    fullMouthReconstructionProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/full-mouth-reconstruction#faq",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/full-mouth-reconstruction#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": fullMouthReconstructionFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const sedationDentistryPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/sedation-dentistry#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Sedation Dentistry",
          "item": "https://livingdentalhealth.com/sedation-dentistry",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/sedation-dentistry#webpage",
      "url": "https://livingdentalhealth.com/sedation-dentistry",
      "inLanguage": "en-US",
      "name": "Sedation Dentistry in Bend, Oregon",
      "description":
        "Mild oral Halcion sedation for anxious patients and oral surgery in Bend, Oregon. A calm pace, individual assessment, and a clear recovery plan.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id": "https://livingdentalhealth.com/sedation-dentistry#procedure",
      },
      "primaryImageOfPage": pageImage("/sedation-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/sedation-dentistry#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    sedationDentistryProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/sedation-dentistry#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/sedation-dentistry#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": sedationDentistryFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const oralCancerScreeningPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id":
        "https://livingdentalhealth.com/oral-cancer-screening#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Oral Cancer Screening",
          "item": "https://livingdentalhealth.com/oral-cancer-screening",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/oral-cancer-screening#webpage",
      "url": "https://livingdentalhealth.com/oral-cancer-screening",
      "inLanguage": "en-US",
      "name": "Oral Cancer Screening in Bend, Oregon",
      "description":
        "Routine oral cancer screening at every cleaning at Living Dental Health, Bend Oregon. Painless, one minute, and dramatically improves early outcomes.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": {
        "@id":
          "https://livingdentalhealth.com/oral-cancer-screening#procedure",
      },
      "primaryImageOfPage": pageImage("/service-preventive.webp", 1200, 900),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id":
          "https://livingdentalhealth.com/oral-cancer-screening#breadcrumbs",
      },
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    oralCancerScreeningProcedure,
    {
      "@type": "FAQPage",
      "@id": "https://livingdentalhealth.com/oral-cancer-screening#faq",
      "isPartOf": {
        "@id": "https://livingdentalhealth.com/oral-cancer-screening#webpage",
      },
      "inLanguage": "en-US",
      "mainEntity": oralCancerScreeningFaq.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ],
  { includeDoctor: true }
);

export const aboutPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/about#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Meet Dr. Engel",
          "item": "https://livingdentalhealth.com/about",
        },
      ],
    },
    {
      "@type": "AboutPage",
      "@id": "https://livingdentalhealth.com/about#aboutpage",
      "url": "https://livingdentalhealth.com/about",
      "name": "Meet Dr. Andy Engel — Living Dental Health",
      "description":
        "Dr. Andrew W. Engel DMD is the founder of Living Dental Health in Bend, Oregon. OHSU graduate with a chemistry minor from the University of Oregon and over 1,000 hours of continuing education in smile design, cosmetic dentistry, and full mouth reconstruction.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mainEntity": { "@id": "https://livingdentalhealth.com/#doctor" },
      "primaryImageOfPage": pageImage("/dr-andy.png", 1120, 1404),
      "breadcrumb": { "@id": "https://livingdentalhealth.com/about#breadcrumbs" },
      "inLanguage": "en-US",
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
  ],
  { includeDoctor: true }
);

// Team page: AboutPage + Person entities for Dr. Engel (#doctor) and the team.
// Third-party Google reviews displayed on the page are intentionally not marked
// up as first-party Review nodes per Google's self-serving review policy.
export const teamPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/team#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "The Team",
          "item": "https://livingdentalhealth.com/team",
        },
      ],
    },
    {
      "@type": "AboutPage",
      "@id": "https://livingdentalhealth.com/team#aboutpage",
      "url": "https://livingdentalhealth.com/team",
      "name": "Meet the Team — Living Dental Health",
      "description":
        "Meet Dr. Andy Engel and the Living Dental Health team in Bend, Oregon — hygienists, dental assistant, office manager, and operations.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mentions": [
        { "@id": "https://livingdentalhealth.com/#doctor" },
        { "@id": "https://livingdentalhealth.com/team#samantha-gassman" },
        { "@id": "https://livingdentalhealth.com/team#francie-engel" },
        { "@id": "https://livingdentalhealth.com/team#nicole-tarpey" },
        { "@id": "https://livingdentalhealth.com/team#sacha-lodge" },
        { "@id": "https://livingdentalhealth.com/team#christy-spencer" },
      ],
      "primaryImageOfPage": pageImage("/team.webp", 1448, 1086),
      "breadcrumb": { "@id": "https://livingdentalhealth.com/team#breadcrumbs" },
      "inLanguage": "en-US",
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "Person",
      "@id": "https://livingdentalhealth.com/team#samantha-gassman",
      "name": "Samantha Gassman",
      "jobTitle": "Office Manager",
      "worksFor": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "Person",
      "@id": "https://livingdentalhealth.com/team#francie-engel",
      "name": "Francie Engel",
      "jobTitle": "Operations Administrator",
      "worksFor": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "Person",
      "@id": "https://livingdentalhealth.com/team#nicole-tarpey",
      "name": "Nicole Tarpey",
      "jobTitle": "Dental Hygienist",
      "worksFor": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "Person",
      "@id": "https://livingdentalhealth.com/team#sacha-lodge",
      "name": "Sacha Lodge",
      "jobTitle": "Dental Hygienist",
      "worksFor": { "@id": "https://livingdentalhealth.com/#business" },
    },
    {
      "@type": "Person",
      "@id": "https://livingdentalhealth.com/team#christy-spencer",
      "name": "Christy Spencer",
      "jobTitle": "Dental Assistant",
      "worksFor": { "@id": "https://livingdentalhealth.com/#business" },
    },
  ],
  { includeDoctor: true }
);

export const postOpPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/patient-info/post-op#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "New Patients",
          "item": "https://livingdentalhealth.com/patient-info",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Post-Op Instructions",
          "item": "https://livingdentalhealth.com/patient-info/post-op",
        },
      ],
    },
    {
      "@type": "MedicalWebPage",
      "@id": "https://livingdentalhealth.com/patient-info/post-op#webpage",
      "url": "https://livingdentalhealth.com/patient-info/post-op",
      "name": "Post-Op Instructions — Living Dental Health",
      "description":
        "After-care instructions following dental procedures at Living Dental Health in Bend, Oregon — covering extractions, dental implants, bone and tissue grafting, and routine care.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "mentions": [
        { "@id": "https://livingdentalhealth.com/implants-surgery#bone-grafting" },
        { "@id": "https://livingdentalhealth.com/implants-surgery#implants" },
        { "@id": "https://livingdentalhealth.com/implants-surgery#extractions" },
      ],
      "primaryImageOfPage": pageImage("/patient-info-hero.webp", 1916, 821),
      "reviewedBy": { "@id": "https://livingdentalhealth.com/#doctor" },
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/patient-info/post-op#breadcrumbs",
      },
      "inLanguage": "en-US",
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
    },
  ],
  { includeDoctor: true }
);

export const beforeAndAfterPageSchema: JsonLdGraph = composeRouteGraph(
  [
    {
      "@type": "BreadcrumbList",
      "@id": "https://livingdentalhealth.com/before-and-after#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://livingdentalhealth.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "The Work",
          "item": "https://livingdentalhealth.com/before-and-after",
        },
      ],
    },
    {
      "@type": "CollectionPage",
      "@id":
        "https://livingdentalhealth.com/before-and-after#collectionpage",
      "url": "https://livingdentalhealth.com/before-and-after",
      "name": "The Work — Before & After Cases",
      "description":
        "Real before-and-after dental cases from Dr. Andy Engel at Living Dental Health in Bend, Oregon — porcelain veneers, crowns, and full mouth reconstruction, planned and finished in-house.",
      "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
      "about": { "@id": "https://livingdentalhealth.com/#business" },
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "primaryImageOfPage": pageImage("/case-01.webp", 1269, 1240),
      "breadcrumb": {
        "@id": "https://livingdentalhealth.com/before-and-after#breadcrumbs",
      },
      "inLanguage": "en-US",
      "publisher": { "@id": "https://livingdentalhealth.com/#business" },
      "hasPart": [
        { "@id": "https://livingdentalhealth.com/before-and-after#case-01" },
        { "@id": "https://livingdentalhealth.com/before-and-after#case-02" },
        { "@id": "https://livingdentalhealth.com/before-and-after#case-03" },
        { "@id": "https://livingdentalhealth.com/before-and-after#case-04" },
        { "@id": "https://livingdentalhealth.com/before-and-after#case-05" },
        { "@id": "https://livingdentalhealth.com/before-and-after#case-06" },
      ],
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-01",
      "url": "https://livingdentalhealth.com/case-01.webp",
      "contentUrl": "https://livingdentalhealth.com/case-01.webp",
      "width": 1269,
      "height": 1240,
      "about": { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#veneers" },
      "name": "Case 01",
      "caption":
        "Before and after porcelain veneers by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 01",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-02",
      "url": "https://livingdentalhealth.com/case-02.webp",
      "contentUrl": "https://livingdentalhealth.com/case-02.webp",
      "width": 1254,
      "height": 1254,
      "about": {
        "@id":
          "https://livingdentalhealth.com/full-mouth-reconstruction#procedure",
      },
      "name": "Case 02",
      "caption":
        "Before and after full mouth reconstruction by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 02",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-03",
      "url": "https://livingdentalhealth.com/case-03.webp",
      "contentUrl": "https://livingdentalhealth.com/case-03.webp",
      "width": 1254,
      "height": 1254,
      "about": { "@id": "https://livingdentalhealth.com/general-dentistry#crowns" },
      "name": "Case 03",
      "caption":
        "Before and after porcelain crowns by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 03",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-04",
      "url": "https://livingdentalhealth.com/case-04.webp",
      "contentUrl": "https://livingdentalhealth.com/case-04.webp",
      "width": 1254,
      "height": 1254,
      "about": { "@id": "https://livingdentalhealth.com/general-dentistry#crowns" },
      "name": "Case 04",
      "caption":
        "Before and after porcelain crowns by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 04",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-05",
      "url": "https://livingdentalhealth.com/case-05.webp",
      "contentUrl": "https://livingdentalhealth.com/case-05.webp",
      "width": 1254,
      "height": 1254,
      "about": {
        "@id":
          "https://livingdentalhealth.com/full-mouth-reconstruction#procedure",
      },
      "name": "Case 05",
      "caption":
        "Before and after full mouth reconstruction by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 05",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "https://livingdentalhealth.com/before-and-after#case-06",
      "url": "https://livingdentalhealth.com/case-06.webp",
      "contentUrl": "https://livingdentalhealth.com/case-06.webp",
      "width": 1254,
      "height": 1254,
      "about": { "@id": "https://livingdentalhealth.com/cosmetic-dentistry#smile-design" },
      "name": "Case 06",
      "caption":
        "Before and after crowns and veneers by Dr. Andy Engel at Living Dental Health in Bend, Oregon — Case 06",
      "creator": { "@id": "https://livingdentalhealth.com/#doctor" },
      "creditText": "Dr. Andy Engel, Living Dental Health",
      "copyrightNotice": "© Living Dental Health, PLLC",
      "acquireLicensePage": "https://livingdentalhealth.com/contact",
      "isPartOf": {
        "@id":
          "https://livingdentalhealth.com/before-and-after#collectionpage",
      },
    },
  ],
  { includeDoctor: true }
);

export const privacyPageSchema: JsonLdGraph = composeRouteGraph([
  {
    "@type": "BreadcrumbList",
    "@id": "https://livingdentalhealth.com/privacy#breadcrumbs",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://livingdentalhealth.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Privacy Policy",
        "item": "https://livingdentalhealth.com/privacy",
      },
    ],
  },
  {
    "@type": "WebPage",
    "@id": "https://livingdentalhealth.com/privacy#webpage",
    "url": "https://livingdentalhealth.com/privacy",
    "name": "Privacy Policy — Living Dental Health, Bend Oregon",
    "description":
      "How Living Dental Health collects, uses, and protects patient information.",
    "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
    "about": { "@id": "https://livingdentalhealth.com/#business" },
    "primaryImageOfPage": pageImage("/hero-couple-enhanced.jpg", 1536, 1024),
    "breadcrumb": {
      "@id": "https://livingdentalhealth.com/privacy#breadcrumbs",
    },
    "inLanguage": "en-US",
    "publisher": { "@id": "https://livingdentalhealth.com/#business" },
  },
]);

export const accessibilityPageSchema: JsonLdGraph = composeRouteGraph([
  {
    "@type": "BreadcrumbList",
    "@id": "https://livingdentalhealth.com/accessibility#breadcrumbs",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://livingdentalhealth.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Website Accessibility",
        "item": "https://livingdentalhealth.com/accessibility",
      },
    ],
  },
  {
    "@type": "WebPage",
    "@id": "https://livingdentalhealth.com/accessibility#webpage",
    "url": "https://livingdentalhealth.com/accessibility",
    "name": "Website Accessibility | Living Dental Health",
    "description":
      "Contact Living Dental Health if you need help using this website or accessing practice information.",
    "isPartOf": { "@id": "https://livingdentalhealth.com/#website" },
    "about": { "@id": "https://livingdentalhealth.com/#business" },
    "primaryImageOfPage": pageImage("/hero-couple-enhanced.jpg", 1536, 1024),
    "breadcrumb": {
      "@id": "https://livingdentalhealth.com/accessibility#breadcrumbs",
    },
    "inLanguage": "en-US",
    "publisher": { "@id": "https://livingdentalhealth.com/#business" },
  },
]);

// The visible evidence blocks and page relationships share one source of truth.
export function withCareEvidence(schema: JsonLdGraph, key: EvidenceKey): JsonLdGraph {
  const links = careEvidence[key].links as EvidenceLink[];
  const relatedLink = links.map((link) =>
    link.href.startsWith("/") ? `${BASE_URL}${link.href}` : link.href
  );
  if (key === "home" || key === "about") {
    relatedLink.push(...practiceAwards.map((award) => award.href));
  }
  const caseSubjects: Record<string, { "@id": string }[]> = {
    "https://livingdentalhealth.com/cosmetic-dentistry#veneers": [
      { "@id": "https://livingdentalhealth.com/before-and-after#case-01" },
    ],
    "https://livingdentalhealth.com/cosmetic-dentistry#smile-design": [
      { "@id": "https://livingdentalhealth.com/before-and-after#case-06" },
    ],
    "https://livingdentalhealth.com/general-dentistry#crowns": [
      { "@id": "https://livingdentalhealth.com/before-and-after#case-03" },
      { "@id": "https://livingdentalhealth.com/before-and-after#case-04" },
    ],
    "https://livingdentalhealth.com/full-mouth-reconstruction#procedure": [
      { "@id": "https://livingdentalhealth.com/before-and-after#case-02" },
      { "@id": "https://livingdentalhealth.com/before-and-after#case-05" },
    ],
  };
  return {
    ...schema,
    "@graph": schema["@graph"].map((node) => {
      const cases = node["@id"] ? caseSubjects[node["@id"]] : undefined;
      if (cases) return { ...node, subjectOf: cases };
      const types = Array.isArray(node["@type"]) ? node["@type"] : [String(node["@type"])];
      if (!types.some((t) => ["WebPage", "MedicalWebPage", "AboutPage"].includes(t))) {
        return node;
      }
      const existingMentions = Array.isArray(node.mentions)
        ? (node.mentions as { "@id"?: string }[])
        : [];
      const seen = new Set(existingMentions.map((m) => m["@id"]).filter(Boolean));
      const addedMentions = links
        .filter((link) => link.entity && !seen.has(link.entity))
        .map((link) => ({ "@id": link.entity! }));
      return {
        ...node,
        relatedLink,
        mentions: [...existingMentions, ...addedMentions],
      };
    }),
  };
}
