import type { Metadata } from "next";
import { BUSINESS } from "./business";

const BASE_URL = BUSINESS.origin;

export function serviceMetadata(
  path: string,
  title: string,
  description: string,
  image: string,
): Metadata {
  const canonicalUrl = path === "/" ? BASE_URL : `${BASE_URL}${path}`;
  const absoluteImage = image.startsWith("http") ? image : `${BASE_URL}${image}`;
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      images: [absoluteImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImage],
    },
  };
}
