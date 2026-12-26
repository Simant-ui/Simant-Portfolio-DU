"use client";

import React, { useEffect, useState } from "react";
import { IntroOverlay } from "./intro-overlay";
import { Navbar } from "./navbar";
import { HeroSection } from "./hero-section";
import { AboutBento } from "./about-bento";
import { ExpertiseSection } from "./expertise-section";
import { TechUniverse } from "./tech-universe";
import { ProjectsSection } from "./projects-section";
import { BusinessHubHomeSection } from "./business-hub-home";
import { PortfolioDataProvider } from "./portfolio-data-provider";
import {
  ContactSection,
  ExperienceSection,
  Footer,
  ServicesSection,
} from "./experience-services-contact";

export function PortfolioShell() {
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "visit", path: "/" }),
    }).catch(() => {});
  }, []);

  return (
    <PortfolioDataProvider>
      <div className="relative min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
        <IntroOverlay />
        <Navbar />
        <main>
          <HeroSection />
          <AboutBento />
          <ExpertiseSection />
          <TechUniverse />
          <ProjectsSection />
          <ExperienceSection />
          <ServicesSection onSelectService={setSelectedService} />
          <BusinessHubHomeSection />
          <ContactSection selectedService={selectedService} />
        </main>
        <Footer />
      </div>
    </PortfolioDataProvider>
  );
}
