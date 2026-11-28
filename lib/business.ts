export const BUSINESS = {
  origin: "https://livingdentalhealth.com",
  name: "Living Dental Health",
  legalName: "Living Dental Health, PLLC",
  alternateName: "Living Dental Health Bend Oregon",
  slogan: "Focused on customized care with a gentle touch",
  taglineShort: "Customized care, with a gentle touch — your dentist in Bend.",
  foundingYear: "2013",
  npi: "1700144870",
  npiRegistryUrl: "https://npiregistry.cms.hhs.gov/provider-view/1700144870",
  phoneDisplay: "(541) 550-5311",
  phoneE164: "+1-541-550-5311",
  phoneHref: "tel:+15415505311",
  email: "info@livingdentalhealth.com",
  emailHref: "mailto:info@livingdentalhealth.com",
  newPatientAges: "ages 12 and up",
  address: {
    streetAddress: "930 SW Yates Dr",
    addressLocality: "Bend",
    addressRegion: "OR",
    postalCode: "97702",
    addressCountry: "US",
    cityStateZip: "Bend, OR 97702",
    formatted: "930 SW Yates Dr, Bend, OR 97702",
  },
  geo: {
    latitude: 44.0413898,
    longitude: -121.3340262,
  },
  hours: {
    summary: "Tue–Fri · 8a–5p",
    inlineSummary: "Tuesday through Friday, 8:00 AM to 5:00 PM",
    closedSummary: "Closed Mon / Sat / Sun",
    daysOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "17:00",
  },
  areaServed: [
    {
      id: "https://livingdentalhealth.com/#place-bend",
      type: "City" as const,
      name: "Bend",
      sameAs: "https://en.wikipedia.org/wiki/Bend,_Oregon",
      containedInState: {
        name: "Oregon",
        sameAs: "https://en.wikipedia.org/wiki/Oregon",
      },
    },
    {
      id: "https://livingdentalhealth.com/#place-deschutes-county",
      type: "AdministrativeArea" as const,
      name: "Deschutes County",
      sameAs: "https://en.wikipedia.org/wiki/Deschutes_County,_Oregon",
    },
    {
      id: "https://livingdentalhealth.com/#place-central-oregon",
      type: "AdministrativeArea" as const,
      name: "Central Oregon",
      sameAs: "https://en.wikipedia.org/wiki/Central_Oregon",
    },
  ],
  areaServedSummary: "Serving Bend, Deschutes County, and Central Oregon.",
  reviews: {
    ratingValue: "4.9",
    reviewCount: "211",
    summaryLabel: "211 Google Reviews",
  },
  awards: [
    {
      label: "2026 Platinum — Dental Hygiene Clinic",
      fullTitle: "CommunityVotes Bend 2026 Platinum Winner — Dental Hygiene Clinic",
      href: "https://bend.communityvotes.com/2026/01/healthcare/dental-hygiene-clinic",
    },
    {
      label: "2025 Platinum — Dental Hygiene Clinic",
      fullTitle: "CommunityVotes Bend 2025 Platinum Winner — Dental Hygiene Clinic",
      href: "https://bend.communityvotes.com/2025/01/healthcare/dental-hygiene-clinic",
    },
    {
      label: "2025 Gold — Dental Clinic",
      fullTitle: "CommunityVotes Bend 2025 Gold Winner — Dental Clinic",
      href: "https://bend.communityvotes.com/2025/01/healthcare/dental-clinic",
    },
  ],
  doctor: {
    id: "https://livingdentalhealth.com/#doctor",
    name: "Andrew W. Engel DMD",
    displayName: "Dr. Andy Engel",
    fullDisplayName: "Dr. Andrew W. Engel, DMD",
    alternateNames: ["Dr. Andy Engel", "Dr. Andrew Engel"],
    jobTitle: "Dentist",
    practicingSince: "1998",
    yearsInBend: 28,
    ceHours: "1,000+",
    npi: "1417943010",
    npiRegistryUrl: "https://npiregistry.cms.hhs.gov/provider-view/1417943010",
    healthgradesUrl: "https://www.healthgrades.com/dentist/dr-andrew-engel-yyh3w",
    url: "https://livingdentalhealth.com/about",
    image: "https://livingdentalhealth.com/images/brand/dr-andy-engel.jpg",
  },
  sameAs: [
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
  doesNotProvide: [
    "Endodontics / root canals (referred to trusted Bend endodontists)",
    "General anesthesia or IV sedation (only mild oral Halcion sedation is offered in-house)",
    "Pediatric dental care for children under age 12 (referred to a pediatric dentist)",
  ],
  services: [
    {
      label: "General Dentistry",
      path: "/general-dentistry",
      summary:
        "60-minute dental cleanings and exams, tooth-colored composite fillings, porcelain crowns, dental bridges, custom dentures, digital X-rays, and in-house 3D CBCT imaging.",
    },
    {
      label: "Cosmetic Dentistry",
      path: "/cosmetic-dentistry",
      summary:
        "Listening-first smile design, porcelain veneers, dental bonding, professional teeth whitening, and ClearCorrect clear aligners.",
    },
    {
      label: "Teeth Whitening",
      path: "/teeth-whitening",
      summary:
        "Professional whitening and custom bleaching plans tailored around tooth sensitivity and existing dental restorations.",
    },
    {
      label: "ClearCorrect Clear Aligners",
      path: "/clear-correct-braces",
      summary:
        "Doctor-supervised removable clear aligners planned and managed in-house by Dr. Engel (providing clear aligner therapy since 2001).",
    },
    {
      label: "Dental Implants & Oral Surgery",
      path: "/implants-surgery",
      summary:
        "In-house surgical care including dental implants, bone and soft-tissue grafting, wisdom teeth removal, dental extractions, and 3D CBCT imaging.",
    },
    {
      label: "Dental Implants",
      path: "/dental-implants",
      summary:
        "Single-tooth to full-arch dental implants planned with 3D CBCT imaging and custom 3D-printed surgical guides, placed and restored in-house.",
    },
    {
      label: "Bone Grafting",
      path: "/bone-grafting",
      summary:
        "In-house bone and soft-tissue grafting to rebuild or preserve jawbone support when clinically indicated.",
    },
    {
      label: "Wisdom Teeth Removal",
      path: "/wisdom-teeth-removal",
      summary:
        "Individualized evaluation and in-office removal of erupted or impacted wisdom teeth under local anesthesia when clinically appropriate.",
    },
    {
      label: "Dental Extractions",
      path: "/dental-extractions",
      summary:
        "Evaluation, gentle in-office tooth extractions under local anesthesia, post-operative guidance, and replacement planning.",
    },
    {
      label: "Full Mouth Reconstruction",
      path: "/full-mouth-reconstruction",
      summary:
        "Comprehensive, bite-calibrated reconstruction for severe wear, multiple missing teeth, or failing dental work — backed by 1,000+ CE hours.",
    },
    {
      label: "Sedation Dentistry",
      path: "/sedation-dentistry",
      summary:
        "Mild oral conscious sedation with Halcion (triazolam) paired with an unhurried, judgment-free appointment pace.",
    },
    {
      label: "Oral Cancer Screening",
      path: "/oral-cancer-screening",
      summary:
        "Painless 1–2 minute visual and palpation oral cancer screening included at no extra charge in every routine cleaning and exam.",
    },
  ],
} as const;
