import React from "react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";

export const metadata = {
  title: "Privacy Policy",
  description: "How Simant Shrestha's portfolio and AI Career Studio handle user data and privacy.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-32 pb-20 space-y-8">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-widest text-violet-500 mb-2">
            Legal
          </p>
          <h1 className="font-display text-4xl font-bold">Privacy Policy</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            This policy describes the actual behavior of Simant Shrestha&apos;s Portfolio and Simant AI Career Studio.
          </p>
        </div>

        <section className="glass-card rounded-3xl p-7 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">1. Guest Resume Data</h2>
            <p>
              When you use Simant AI Career Studio without signing in, your resume and cover letter drafts are stored locally inside your browser&apos;s localStorage. We do not permanently store guest resume content on our servers without your consent.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">2. AI Processing</h2>
            <p>
              When you explicitly consent and click an AI writing button, only the relevant text is sent through our server-side API route to OpenAI to generate or polish your wording. Private resume text is never logged for analytics.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">3. Optional Accounts &amp; Contact Forms</h2>
            <p>
              If you create an optional account, your hashed password and saved documents are stored securely in MongoDB and scoped strictly to your user ID. You may delete your account and all saved documents at any time from the Dashboard.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-1">4. Aggregate Analytics</h2>
            <p>
              We may record anonymous aggregate event counts (page visits, resume creations, PDF downloads) without collecting private resume contents.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
