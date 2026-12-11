import type { Metadata } from "next";
import { Great_Vibes, Cormorant_Garamond, Montserrat } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { site } from "@/content/site";
import "./globals.css";

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
});

// Title and description are the home page's own copy: the logo's alt text and
// location line, and the retreat section's opening sentence.
const title = "Word & Song Sabbatical — Koivikko, Mikkeli, Finland";
const description =
  "Step away from the noise and rediscover true rest in Christ. Ten days of God's Word, nature, worship, and deep renewal.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s — Word & Song" },
  description,
  // No title or description here: Next fills og:title and og:description from
  // each page's own, which a value set here would override on every page.
  openGraph: {
    type: "website",
    siteName: "Word & Song",
    images: [{ url: "/images/banner.jpeg", width: 1536, height: 1024, alt: "Mist over a forest lake at sunrise" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${greatVibes.variable} ${cormorant.variable} ${montserrat.variable} antialiased`}
      >
        {children}
      </body>
      <GoogleAnalytics gaId="G-21XBGB00BD" />
    </html>
  );
}
