import type { Metadata } from "next";
import localFont from "next/font/local";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const inter = localFont({
  src: "../../public/fonts/inter.woff2",
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../../public/fonts/space-grotesk.woff2",
  variable: "--font-display",
  display: "swap",
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://2bitengineering.com";

export const metadata: Metadata = {
  title: { default: "2-Bit Engineering", template: "%s — 2-Bit Engineering" },
  description:
    "Custom web solutions built on Next.js, TypeScript, and PostgreSQL. Marketing sites, admin dashboards, and custom apps — production-ready, fully owned by you.",
  metadataBase: new URL(BASE),
  openGraph: {
    type: "website",
    siteName: "2-Bit Engineering",
    title: "2-Bit Engineering",
    description:
      "Custom web solutions built on Next.js, TypeScript, and PostgreSQL. Production-ready, fully owned by you.",
    url: BASE,
  },
  twitter: {
    card: "summary_large_image",
    title: "2-Bit Engineering",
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
        <ChatWidget />
      </body>
    </html>
  );
}
