import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://2bitengineering.com";

export const metadata: Metadata = {
  title: { default: "2-bit Engineering", template: "%s — 2-bit Engineering" },
  description:
    "Custom web solutions built on Next.js, TypeScript, and PostgreSQL. Marketing sites, admin dashboards, and custom apps — production-ready, fully owned by you.",
  metadataBase: new URL(BASE),
  openGraph: {
    type: "website",
    siteName: "2-bit Engineering",
    title: "2-bit Engineering",
    description:
      "Custom web solutions built on Next.js, TypeScript, and PostgreSQL. Production-ready, fully owned by you.",
    url: BASE,
  },
  twitter: {
    card: "summary_large_image",
    title: "2-bit Engineering",
    description: "Web solutions built from the bits up.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
