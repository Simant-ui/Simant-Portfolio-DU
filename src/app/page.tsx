import React from "react";
import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { BRAND } from "@/lib/constants";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: BRAND.fullName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    homeLocation: {
      "@type": "Place",
      name: BRAND.location,
    },
    jobTitle: "Multidisciplinary Technology & Business Professional",
    description: BRAND.intro,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PortfolioShell />
    </>
  );
}
