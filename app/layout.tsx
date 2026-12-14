import ConversionTracking from "@/components/ConversionTracking";
import SiteFooter from "@/components/SiteFooter";
import WebMcpBridge from "@/components/WebMcpBridge";
import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-dm-sans",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://livingdentalhealth.com"),
  title: "Living Dental Health — Family, Cosmetic & Implant Dentist in Bend, OR",
  description:
    "Dr. Andy Engel, DMD — Westside Bend dental studio (930 SW Yates Dr) providing family dentistry (ages 12+), cosmetic dentistry, ClearCorrect, 3D-guided dental implants, and full mouth reconstruction since 1998.",
  openGraph: {
    title: "Living Dental Health — Family, Cosmetic & Implant Dentist in Bend, OR",
    description:
      "Dr. Andy Engel, DMD — Westside Bend dental studio providing family, cosmetic, and 3D-guided implant dentistry in Bend since 1998.",
    url: "https://livingdentalhealth.com",
    images: ["/hero-couple-enhanced.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Living Dental Health — Family, Cosmetic & Implant Dentist in Bend, OR",
    description:
      "Family, cosmetic, and 3D-guided implant dentistry in Westside Bend, OR with Dr. Andy Engel, DMD.",
    images: ["/hero-couple-enhanced.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable} ${inter.variable}`}>
      <body>
        {children}
        <SiteFooter />
        <ConversionTracking />
        <WebMcpBridge />
      </body>
    </html>
  );
}
