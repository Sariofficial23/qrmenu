import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { JetBrains_Mono, Manrope, Unbounded } from "next/font/google";
import "../globals.css";
import { indexable, site } from "@/config/site";
import { getDict, htmlLang, isLang, langs, ogLocale, pathFor } from "@/lib/i18n";
import { Analytics } from "@/components/Analytics";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-unbounded", display: "swap", weight: ["500", "600", "700", "800"] });
const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-jetbrains", display: "swap", weight: ["400", "500"] });

export const dynamicParams = false;
export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0B0B0D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(site.url),
    title: t.meta.title,
    description: t.meta.description,
    applicationName: site.name,
    authors: [{ name: site.owner }],
    alternates: {
      canonical: pathFor(lang),
      languages: { uz: "/", ru: "/ru", en: "/en", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: t.meta.title,
      description: t.meta.description,
      url: pathFor(lang),
      locale: ogLocale[lang],
      alternateLocale: langs.filter((l) => l !== lang).map((l) => ogLocale[l]),
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.jpg"] },
    robots: { index: indexable, follow: indexable },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    url: site.url,
    image: `${site.url}/images/sardor-portrait.jpg`,
    telephone: site.phone,
    areaServed: "UZ",
    founder: { "@type": "Person", name: site.owner, jobTitle: "IT Developer" },
    sameAs: [`https://instagram.com/${site.instagram}`, `https://t.me/${site.telegram}`],
  };
  return (
    <html lang={htmlLang[lang]} className={`${manrope.variable} ${unbounded.variable} ${mono.variable}`}>
      <body>
        {children}
        <div className="grain" aria-hidden />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Analytics />
      </body>
    </html>
  );
}
