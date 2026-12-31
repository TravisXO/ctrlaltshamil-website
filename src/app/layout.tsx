import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AmbientBackground } from "@/components/site/ambient-background";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { AnchorScroll } from "@/components/site/anchor-scroll";
import { SiteJsonLd } from "@/components/site/structured-data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Web Developer & SEO in Lusaka, Zambia | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Websites, software, AI integration and SEO for businesses in Zambia, by Alexander Shamil Mondoka.",
  // Lets Google show full-size pictures and longer snippets.
  robots: {
    googleBot: { "max-image-preview": "large", "max-snippet": -1 },
  },
  twitter: { card: "summary_large_image" },
  // The codes Google and Bing give you to prove the site is yours.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION && {
      other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION },
    }),
  },
};

export const viewport: Viewport = { themeColor: "#0d0814" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AmbientBackground />
        <AnchorScroll />
        <SiteJsonLd />
      </body>
    </html>
  );
}
