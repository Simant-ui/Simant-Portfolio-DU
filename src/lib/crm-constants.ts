export const COLLABORATION_CATEGORIES = [
  { title: "Startup Ideas", icon: "Rocket", desc: "Share early-stage or structured startup concepts ready for validation and execution." },
  { title: "Business Partnerships", icon: "Handshake", desc: "Explore long-term commercial partnerships built on shared strengths." },
  { title: "Technical Co-founder Opportunities", icon: "Cpu", desc: "Connect around building technology-driven ventures together." },
  { title: "Software Development", icon: "Code2", desc: "Custom platforms, internal systems, and scalable software tools." },
  { title: "Website Development", icon: "Globe", desc: "Modern responsive websites and high-impact digital brand platforms." },
  { title: "Mobile App Development", icon: "Smartphone", desc: "Android and cross-platform mobile app ideas designed for real users." },
  { title: "E-commerce Business", icon: "ShoppingBag", desc: "Online stores, marketplace models, and digital retail growth." },
  { title: "SaaS Product Development", icon: "Layers", desc: "Subscription software products crafted for recurring digital value." },
  { title: "Business Automation", icon: "Workflow", desc: "Automating workflows, reporting, and repetitive operations." },
  { title: "Digital Marketing", icon: "Megaphone", desc: "Brand positioning, social growth, and campaign strategy." },
  { title: "Sales and Business Development", icon: "TrendingUp", desc: "Lead generation, client acquisition, and commercial outreach." },
  { title: "Finance and Accounting", icon: "Calculator", desc: "Financial clarity, budgeting structure, and analytical support." },
  { title: "Investment Discussions", icon: "Landmark", desc: "Exploratory conversations around viable business initiatives." },
  { title: "Business Consultation", icon: "MessageSquare", desc: "Brainstorming, digital strategy, and practical execution planning." },
  { title: "Freelance Projects", icon: "Briefcase", desc: "Focused short-term or milestone-based digital deliverables." },
  { title: "Other Innovative Ideas", icon: "Sparkles", desc: "Any creative concept where technology and business intersect." },
] as const;

export const BUSINESS_STAGES = [
  "Just an Idea",
  "Research Stage",
  "Planning Stage",
  "Prototype Stage",
  "Already Started",
  "Revenue Generating",
  "Looking to Expand",
] as const;

export const BUDGET_OPTIONS = [
  "Not Decided Yet",
  "Below NPR 25,000",
  "NPR 25,000–50,000",
  "NPR 50,000–100,000",
  "NPR 100,000–500,000",
  "NPR 500,000–1,000,000",
  "Above NPR 1,000,000",
  "Open to Discussion",
] as const;

export const COLLABORATION_REQUIREMENTS = [
  "Business Partner",
  "Technical Partner",
  "Co-founder",
  "Software Developer",
  "Website Developer",
  "Mobile App Developer",
  "Marketing Partner",
  "Sales Partner",
  "Finance and Accounting Support",
  "Investment Discussion",
  "Business Consultation",
  "Other",
] as const;

export const CRM_SERVICES = [
  "Custom Software Development",
  "Website Development",
  "Mobile App Development",
  "E-commerce Development",
  "SaaS Development",
  "Business Automation",
  "Digital Marketing",
  "Sales and Business Development",
  "Finance and Accounting Support",
  "Business Consultation",
] as const;

export const INQUIRY_CATEGORIES = [
  "General Inquiry",
  "Hire Me",
  "Freelance Project",
  "Business Collaboration",
  "Technical Support",
  "Website Development",
  "App Development",
  "Marketing and Sales",
  "Finance and Accounting",
  "Other",
] as const;

export const PARTNERSHIP_TYPES = [
  "Business Partner",
  "Technical Partner",
  "Marketing Partner",
  "Sales Partner",
  "Co-founder",
  "Strategic Collaboration",
  "Investment Discussion",
  "Joint Venture",
  "Other",
] as const;

export const MEETING_TYPES = [
  "Phone Call",
  "Online Meeting",
  "In-person Meeting",
  "WhatsApp Discussion",
] as const;

export const SUBMISSION_STATUSES = [
  "New",
  "Under Review",
  "Contacted",
  "Awaiting Response",
  "Meeting Scheduled",
  "Accepted",
  "Rejected",
  "Archived",
] as const;

export const PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const;

export const PIPELINE_STAGES = [
  "New",
  "Under Review",
  "Contacted",
  "Interested",
  "Meeting Scheduled",
  "Proposal Discussion",
  "Negotiation",
  "Accepted",
  "Active Collaboration",
  "Completed",
  "Rejected",
  "Archived",
] as const;

export function buildWhatsAppLink(phone: string, name: string): string {
  const digits = (phone || "").replace(/[^\d]/g, "");
  if (!digits) return "#";
  const msg = encodeURIComponent(
    `Hello ${name || "there"}, thank you for submitting your business idea or inquiry through my website. I would like to discuss your proposal and explore possible collaboration opportunities.`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export function csvSafeCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent spreadsheet formula injection
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "New":
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-500 dark:text-cyan-300";
    case "Under Review":
    case "Interested":
      return "border-violet-500/30 bg-violet-500/10 text-violet-500 dark:text-violet-300";
    case "Contacted":
    case "Proposal Discussion":
    case "Meeting Scheduled":
      return "border-blue-500/30 bg-blue-500/10 text-blue-500 dark:text-blue-300";
    case "Awaiting Response":
    case "Negotiation":
      return "border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-300";
    case "Accepted":
    case "Active Collaboration":
    case "Completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:text-emerald-300";
    case "Rejected":
      return "border-rose-500/30 bg-rose-500/10 text-rose-500 dark:text-rose-300";
    default:
      return "border-slate-500/30 bg-slate-500/10 text-slate-400";
  }
}

export function priorityBadgeClass(priority: string): string {
  switch (priority) {
    case "Urgent":
      return "border-rose-500/40 bg-rose-500/15 text-rose-500 dark:text-rose-300";
    case "High":
      return "border-amber-500/40 bg-amber-500/15 text-amber-500 dark:text-amber-300";
    case "Low":
      return "border-slate-500/30 bg-slate-500/10 text-slate-400";
    default:
      return "border-violet-500/25 bg-violet-500/10 text-violet-500 dark:text-violet-300";
  }
}
