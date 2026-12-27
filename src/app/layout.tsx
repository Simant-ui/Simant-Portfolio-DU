import type { Metadata } from "next";
import {
  Space_Grotesk,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { VisitorTracker } from "@/components/visitor-tracker";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Simant Shrestha — 3D Portfolio & AI Career Studio",
    template: "%s | Simant Shrestha",
  },
  description:
    "Simant Shrestha is a multidisciplinary technology and business professional in Nepal specializing in software development, web development, mobile apps, digital marketing, sales, and finance. Includes Simant AI Career Studio — a free AI resume, CV, and cover letter builder.",
  keywords: [
    "Simant Shrestha",
    "Software Developer in Nepal",
    "Web Developer in Nepal",
    "App Developer in Nepal",
    "Digital Marketing Professional",
    "AI Resume Builder Nepal",
    "Free CV Maker Nepal",
    "Online Resume Maker",
    "Nepali CV Maker",
  ],
  openGraph: {
    title: "Simant Shrestha — Building the Future. Beyond Boundaries.",
    description:
      "Immersive 3D personal portfolio and AI-powered CV, Resume, and Cover Letter Builder.",
    type: "website",
    locale: "en_US",
    siteName: "Simant Shrestha",
  },
  twitter: {
    card: "summary_large_image",
    title: "Simant Shrestha — 3D Portfolio & AI Career Studio",
    description: "Where Technology, Creativity & Business Meet.",
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-violet-500/30 selection:text-violet-100">
        <ThemeProvider>
          <VisitorTracker />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
