import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { LangProvider } from "@/lib/LangContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

// domeniul de producție (folosit la metadataBase / OG / canonical). Actualizează
// dacă publici pe alt domeniu.
const SITE_URL = "https://biliardroyal.ro";
const SITE_NAME = "Billiard Hall";
const SITE_DESC =
  "Club de biliard premium în Chișinău: mese profesionale, lounge & bar, turnee săptămânale. Rezervă-ți masa la Billiard Hall.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Eleganță. Precizie. Pasiune.`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESC,
  keywords: [
    "biliard",
    "club biliard",
    "biliard Chișinău",
    "pool",
    "snooker",
    "piramidă rusească",
    "rezervare masă biliard",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    alternateLocale: ["en_US", "ru_RU"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Eleganță. Precizie. Pasiune.`,
    description: SITE_DESC,
    images: [{ url: "/logo.png", width: 402, height: 300, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Eleganță. Precizie. Pasiune.`,
    description: SITE_DESC,
    images: ["/logo.png"],
  },
};

// Date structurate pentru locația fizică — ajută Google să afișeze card de
// business (adresă, program, telefon) în rezultate și pe hartă.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: SITE_NAME,
  description: SITE_DESC,
  url: SITE_URL,
  telephone: "+373 22 509 499",
  email: "rezervari@biliardroyal.ro",
  image: `${SITE_URL}/logo.png`,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Calea Ieșilor 10",
    addressLocality: "Chișinău",
    addressCountry: "MD",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Sunday"],
      opens: "10:00",
      closes: "02:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Friday", "Saturday"],
      opens: "10:00",
      closes: "04:00",
    },
  ],
  sameAs: [
    "https://facebook.com/",
    "https://instagram.com/",
    "https://tiktok.com/",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ro"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
