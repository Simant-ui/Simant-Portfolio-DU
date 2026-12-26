"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BRAND,
  CONFIGURABLE_TECHNOLOGIES,
  DEFAULT_PROJECTS,
  SERVICES_LIST,
} from "@/lib/constants";

export interface LiveProfile {
  fullName: string;
  brandName: string;
  phoneDisplay: string;
  phoneIntl: string;
  email: string;
  location: string;
  status: string;
  company: string;
  companyUrl: string;
  primaryTagline: string;
  secondaryTagline: string;
  intro: string;
  quote: string;
  profileImageUrl: string;
}

export interface LiveProject {
  id?: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  url: string;
  domain: string;
  shortDescription: string;
  contribution?: string;
  accentFrom?: string;
  accentTo?: string;
}

export interface LiveExperience {
  id?: string;
  company: string;
  companyUrl?: string;
  jobTitle?: string;
  employmentDates?: string;
  location?: string;
  status?: string;
  responsibilities?: string[];
}

export interface LiveEducation {
  id?: string;
  institution: string;
  degree?: string;
  fieldOfStudy?: string;
  academicDates?: string;
  currentlyStudying?: boolean;
  achievements?: string[];
}

export interface LiveTech {
  id?: string;
  name: string;
  category: string;
}

export interface LiveService {
  id?: string;
  title: string;
  description: string;
  icon?: string;
}

interface PortfolioContextValue {
  loaded: boolean;
  profile: LiveProfile;
  projects: LiveProject[];
  experiences: LiveExperience[];
  education: LiveEducation[];
  technologies: LiveTech[];
  services: LiveService[];
  sectionVisibility: Record<string, boolean>;
}

const DEFAULT_VALUE: PortfolioContextValue = {
  loaded: false,
  profile: {
    fullName: BRAND.fullName,
    brandName: BRAND.brandName,
    phoneDisplay: BRAND.phoneDisplay,
    phoneIntl: BRAND.phoneIntl,
    email: BRAND.email,
    location: BRAND.location,
    status: BRAND.status,
    company: BRAND.company,
    companyUrl: BRAND.companyUrl,
    primaryTagline: BRAND.primaryTagline,
    secondaryTagline: BRAND.secondaryTagline,
    intro: BRAND.intro,
    quote: BRAND.quote,
    profileImageUrl: "/images/simant-profile-card.jpg",
  },
  projects: DEFAULT_PROJECTS,
  experiences: [],
  education: [],
  technologies: [...CONFIGURABLE_TECHNOLOGIES],
  services: [...SERVICES_LIST],
  sectionVisibility: {},
};

const PortfolioContext = createContext<PortfolioContextValue>(DEFAULT_VALUE);

export function PortfolioDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortfolioContextValue>(DEFAULT_VALUE);

  const sync = async () => {
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      const rawPhone = String(json.profile?.phoneDisplay || BRAND.phoneDisplay);
      const cleanIntl = rawPhone.replace(/[^\d+]/g, "") || BRAND.phoneIntl;

      setState({
        loaded: true,
        profile: {
          ...DEFAULT_VALUE.profile,
          ...(json.profile || {}),
          phoneDisplay: rawPhone,
          phoneIntl: cleanIntl.startsWith("+") ? cleanIntl : `+${cleanIntl}`,
          email: String(json.profile?.email || BRAND.email),
          profileImageUrl: String(json.profile?.profileImageUrl || "/images/simant-profile-card.jpg"),
        },
        projects: Array.isArray(json.projects) ? json.projects : [],
        experiences: Array.isArray(json.experiences) ? json.experiences : [],
        education: Array.isArray(json.education) ? json.education : [],
        technologies: Array.isArray(json.technologies) ? json.technologies : [],
        services: Array.isArray(json.services) ? json.services : [],
        sectionVisibility: json.sectionVisibility || {},
      });
    } catch {
      // keep current state safely on transient network glitch
    }
  };

  useEffect(() => {
    sync();
    // Auto-sync every 4 seconds so Admin CMS changes appear live without page refresh
    const id = window.setInterval(sync, 4000);
    return () => window.clearInterval(id);
  }, []);

  return <PortfolioContext.Provider value={state}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioData() {
  return useContext(PortfolioContext);
}
