import React from "react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";

export const metadata = {
  title: "Terms of Service",
  description: "Terms of Service for Simant Shrestha's portfolio and AI Career Studio.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-32 pb-20 space-y-8">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-widest text-cyan-500 mb-2">
            Legal
          </p>
          <h1 className="font-display text-4xl font-bold">Terms of Service</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Clear terms governing use of this website and Simant AI Career Studio.
          </p>
        </div>

        <section className="glass-card rounded-3xl p-7 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">1. User-Provided Information</h2>
            <p>
              You are responsible for ensuring all experience, education, skills, dates, and claims entered into your resume or cover letter are truthful and accurate.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">2. AI Suggestions &amp; Quality Scores</h2>
            <p>
              AI-generated suggestions should always be reviewed before submission. Any score displayed in the Resume Quality Checker is an estimated readiness score and does not guarantee employment or employer ATS acceptance.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">3. Acceptable Use</h2>
            <p>
              You agree not to abuse API endpoints, bypass rate limits, or submit malicious content through contact forms or AI tools.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">4. Portfolio Content</h2>
            <p>
              All portfolio branding, code, and original visual assets belong to Simant Shrestha unless otherwise attributed. External client links belong to their respective owners.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
