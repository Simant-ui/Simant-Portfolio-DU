export const BRAND = {
  fullName: "Simant Shrestha",
  brandName: "SIMANT.",
  monogram: "SS",
  phone: "9824718666",
  phoneIntl: "+9779824718666",
  phoneDisplay: "+977 9824718666",
  email: "Shrestha.finance2082@gmail.com",
  location: "Nepal",
  status: "",
  company: "",
  companyUrl: "",
  primaryTagline: "Building the Future. Beyond Boundaries.",
  secondaryTagline: "Where Technology, Creativity & Business Meet.",
  quote: "Learn continuously. Build meaningfully. Grow consistently.",
  intro:
    "I’m Simant Shrestha, a multidisciplinary technology and business professional combining software development, digital creativity, marketing, sales, and financial knowledge to build meaningful digital solutions and create real-world value.",
  studioName: "Simant AI Career Studio",
  studioTagline: "Your Career. Professionally Crafted by AI.",
} as const;

export const HERO_TITLES = [
  "Software Developer",
  "Web Developer",
  "App Developer",
  "Digital Marketer",
  "Sales Professional",
  "Finance & Accounting Professional",
];

export interface ProjectItem {
  slug: string;
  index: string;
  title: string;
  category: string;
  url: string;
  domain: string;
  shortDescription: string;
  overview: string;
  objectives: string[];
  designApproach: string;
  developmentProcess: string;
  contribution: string;
  features: string[];
  technologies: string[];
  accentFrom: string;
  accentTo: string;
}

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    slug: "daisy-hubb",
    index: "01",
    title: "Daisy Hubb",
    category: "Web Platform & Digital Experience",
    url: "https://daisyhubb.com/",
    domain: "daisyhubb.com",
    shortDescription:
      "A modern digital storefront and brand presence designed to present products clearly and deliver a smooth browsing experience across desktop and mobile devices.",
    overview:
      "Daisy Hubb is a live web platform created to establish a clear, modern digital identity and seamless online browsing experience for visitors.",
    objectives: [
      "Present the brand and offerings with clarity and visual consistency.",
      "Ensure fast, responsive access across mobile, tablet, and desktop screens.",
      "Provide an intuitive navigation structure that supports customer discovery.",
    ],
    designApproach:
      "Focused on clean visual hierarchy, balanced whitespace, and approachable typography so products and brand stories remain the focal point.",
    developmentProcess:
      "Built with responsive web standards, structured layout sections, and performance-conscious asset loading for reliable real-world browsing.",
    contribution:
      "Contributed to digital platform development, responsive layout implementation, and live web presentation.",
    features: [
      "Responsive desktop and mobile layout",
      "Clear product and brand presentation",
      "Streamlined user navigation",
      "Live web deployment",
    ],
    technologies: [],
    accentFrom: "#8B5CF6",
    accentTo: "#22D3EE",
  },
  {
    slug: "us-garment-industry",
    index: "02",
    title: "US Garment Industry",
    category: "Business Website & Corporate Presence",
    url: "https://usgarmentindustry.com/",
    domain: "usgarmentindustry.com",
    shortDescription:
      "A professional business website representing US Garment Industry online, showcasing corporate identity, offerings, and accessible contact pathways.",
    overview:
      "US Garment Industry is a live corporate website built to strengthen digital visibility and present the company's garment business professionally online.",
    objectives: [
      "Establish a credible, professional web presence for the garment business.",
      "Organize company information and offerings clearly for prospective partners and buyers.",
      "Deliver consistent performance across all major screen sizes.",
    ],
    designApproach:
      "Structured corporate editorial design that balances brand professionalism with straightforward readability and clear calls to action.",
    developmentProcess:
      "Engineered for stability, mobile usability, and clean semantic structure to support ongoing business growth and discoverability.",
    contribution:
      "Contributed to website creation, information architecture, and responsive frontend execution.",
    features: [
      "Corporate brand presentation",
      "Structured business information sections",
      "Mobile-friendly browsing experience",
      "Direct inquiry pathway",
    ],
    technologies: [],
    accentFrom: "#6366F1",
    accentTo: "#06B6D4",
  },
  {
    slug: "kds-readymade-udhyog",
    index: "03",
    title: "KDS Readymade Udhyog",
    category: "Industry Website & Product Showcase",
    url: "https://www.kdsreadymadeudhyog.com.np/",
    domain: "kdsreadymadeudhyog.com.np",
    shortDescription:
      "An official digital showcase for KDS Readymade Udhyog in Nepal, connecting the manufacturing brand with online visitors through a structured web experience.",
    overview:
      "KDS Readymade Udhyog is a live Nepalese industry website designed to give the readymade garment enterprise an accessible and trustworthy online presence.",
    objectives: [
      "Build an authoritative online home under the official .com.np domain.",
      "Highlight the enterprise clearly for local and regional customers.",
      "Support easy navigation on both mobile networks and desktop computers.",
    ],
    designApproach:
      "Practical, modern industrial branding with clean content blocks, legible contrast, and effortless page scanning.",
    developmentProcess:
      "Delivered with responsive design principles, clean markup, and cross-browser compatibility for dependable day-to-day access.",
    contribution:
      "Contributed to web design, development implementation, and live site launch.",
    features: [
      "Official .com.np business presence",
      "Responsive product and company showcase",
      "Accessible navigation structure",
      "Cross-device compatibility",
    ],
    technologies: [],
    accentFrom: "#A78BFA",
    accentTo: "#22D3EE",
  },
];

export const EXPERTISE_AREAS = [
  {
    id: "software-development",
    title: "Software Development",
    description:
      "Custom software, scalable applications, automation, and digital solutions.",
    icon: "Code2",
    tags: ["Custom Software", "Application Architecture", "Automation", "Digital Solutions"],
  },
  {
    id: "web-development",
    title: "Web Development",
    description:
      "Responsive websites, modern web applications, business platforms, and e-commerce experiences.",
    icon: "Globe",
    tags: ["Responsive Websites", "Web Apps", "Business Platforms", "E-commerce"],
  },
  {
    id: "app-development",
    title: "App Development",
    description:
      "Mobile application development and user-focused digital experiences.",
    icon: "Smartphone",
    tags: ["Mobile UX", "App Workflows", "Cross-Platform", "Digital Products"],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    description:
      "Brand visibility, social media strategy, campaign management, and digital growth.",
    icon: "TrendingUp",
    tags: ["Brand Visibility", "Social Media Strategy", "Campaigns", "Digital Growth"],
  },
  {
    id: "sales-business",
    title: "Sales & Business Development",
    description:
      "Customer relationships, lead generation, sales strategy, and business growth.",
    icon: "Briefcase",
    tags: ["Client Relations", "Lead Generation", "Sales Strategy", "Growth"],
  },
  {
    id: "finance-accounting",
    title: "Finance & Accounting",
    description:
      "Financial operations, accounting knowledge, reporting, budgeting, and business analysis.",
    icon: "Landmark",
    tags: ["Financial Operations", "Accounting", "Reporting", "Budgeting"],
  },
] as const;

export const SERVICES_LIST = [
  {
    id: "custom-software",
    title: "Custom Software Development",
    description:
      "Tailored software systems designed around your workflow, goals, and operational needs.",
    icon: "Cpu",
  },
  {
    id: "website-development",
    title: "Website Development",
    description:
      "Fast, responsive, modern websites that communicate your brand with clarity and authority.",
    icon: "Layout",
  },
  {
    id: "mobile-app",
    title: "Mobile App Development",
    description:
      "User-focused mobile experiences engineered for reliability and smooth interaction.",
    icon: "Smartphone",
  },
  {
    id: "ecommerce",
    title: "E-commerce Development",
    description:
      "Modern online stores built to showcase products and streamline customer journeys.",
    icon: "ShoppingBag",
  },
  {
    id: "business-automation",
    title: "Business Automation",
    description:
      "Streamlining repetitive business processes with smart digital tools and integrations.",
    icon: "Workflow",
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    description:
      "Strategic campaigns and digital presence planning to strengthen brand visibility.",
    icon: "Megaphone",
  },
  {
    id: "sales-business",
    title: "Sales & Business Development",
    description:
      "Structured outreach, relationship building, and growth strategy for modern businesses.",
    icon: "LineChart",
  },
  {
    id: "finance-accounting",
    title: "Finance & Accounting Support",
    description:
      "Clear financial organization, budgeting perspective, reporting, and analytical support.",
    icon: "Calculator",
  },
] as const;

export const CONFIGURABLE_TECHNOLOGIES = [
  { name: "HTML", category: "Frontend", confirmed: true },
  { name: "CSS", category: "Frontend", confirmed: true },
  { name: "JavaScript", category: "Language", confirmed: true },
  { name: "TypeScript", category: "Language", confirmed: true },
  { name: "React", category: "Frontend", confirmed: true },
  { name: "Next.js", category: "Framework", confirmed: true },
  { name: "Tailwind CSS", category: "Styling", confirmed: true },
  { name: "Node.js", category: "Backend", confirmed: true },
  { name: "MongoDB", category: "Database", confirmed: true },
  { name: "APIs", category: "Integration", confirmed: true },
  { name: "GitHub", category: "Workflow", confirmed: true },
  { name: "Cloud Technologies", category: "Infrastructure", confirmed: true },
] as const;
