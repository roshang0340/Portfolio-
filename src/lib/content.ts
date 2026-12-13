export const SPLASH_SEEN_KEY = "rg-portfolio-cinematic-seen-v3";

export type ProjectKind =
  | "audio"
  | "reminder"
  | "list"
  | "travel"
  | "campus"
  | "rail"
  | "comic";

export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  github?: string;
  demo?: string;
  apk?: string;
  accent: string;
  kind: ProjectKind;
};

export const profile = {
  name: "Roshan G",
  role: "Full-Stack Developer & AI Product Builder",
  bio: "I build thoughtful digital products where engineering, artificial intelligence and practical problems meet. Currently pursuing Computer Science and Business Systems, with a focus on building, shipping and learning in public.",
  tagline: "Ideas deserve to become useful products.",
  github: "https://github.com/roshang0340",
  linkedin: "https://www.linkedin.com/in/roshang0340/",
  credly: "https://www.credly.com/users/roshang",
  resume: "/resume.pdf",
  education: {
    institution: "Mailam Engineering College",
    degree: "B.Tech — Computer Science and Business Systems",
    years: "2024 – 2028",
    university: "Anna University",
  },
};

const rawProjects: Project[] = [
  {
    id: "campus-voice",
    title: "Campus Voice",
    category: "Campus Systems",
    summary:
      "Anonymous student-complaint management platform with department workflows, resolution threads, and analytics.",
    stack: ["React", "Express", "TypeScript", "SQLite"],
    github: "https://github.com/roshang0340/campus-voice",
    accent: "#6c5ce7",
    kind: "campus",
  },
  {
    id: "comiccraft-ai",
    title: "ComicCraft AI",
    category: "Generative AI",
    summary:
      "Generative-AI comic studio for story outlines, dialogue, illustrated panels, and multi-page PDF publishing.",
    stack: ["Python", "FastAPI", "Gemini", "FLUX", "ReportLab"],
    github: "https://github.com/roshang0340/ComicsMaker.ai",
    accent: "#7c5cbf",
    kind: "comic",
  },
  {
    id: "list-maker-ai",
    title: "List Maker AI",
    category: "Everyday AI",
    summary:
      "AI-driven personalized meal planning and shopping-list application deployed on Vercel.",
    stack: ["Next.js", "React", "TypeScript", "Gemini"],
    demo: "https://list-maker-ai-dun.vercel.app/",
    accent: "#6757a8",
    kind: "list",
  },
  {
    id: "railway-gate-ai",
    title: "Railway Gate AI",
    category: "Smart Transport",
    summary:
      "Interactive demonstration of railway level-crossing predictions, delays, and alternate-route decisions.",
    stack: ["Interactive Demo", "Simulation", "Transport"],
    github:
      "https://github.com/roshang0340/Railway-Gate-AI-Real-Time-Level-Crossing-Prediction-System-demo",
    accent: "#5f538c",
    kind: "rail",
  },
  {
    id: "smart-reminder",
    title: "Smart Reminder",
    category: "Intelligent Automation",
    summary:
      "Intelligent scheduling via natural language with voice, SMS, email, and push alerts, plus payment integration.",
    stack: ["React", "TypeScript", "Express", "Gemini", "Twilio", "Razorpay"],
    github: "https://github.com/roshang0340/Smart-Reminder",
    demo: "https://smart-reminder-zjft.onrender.com/",
    accent: "#5a4ca6",
    kind: "reminder",
  },
  {
    id: "travel-tracker",
    title: "Travel Tracker",
    category: "Mobile Experience",
    summary:
      "Android travel-tracking application focused on journey recording and travel management.",
    stack: ["Android", "Location", "Maps"],
    github: "https://github.com/roshang0340/Travel-Tracker",
    apk: "https://drive.google.com/file/d/1q5Y48782JU8T_YjV0aKeLe5iV10h0fpa/view?usp=drivesdk",
    accent: "#576296",
    kind: "travel",
  },
  {
    id: "vaanix-ai",
    title: "VaaniX AI",
    category: "Language Intelligence",
    summary:
      "Audio transcription and language-assistance application supporting Tamil and English workflows.",
    stack: ["AI", "Speech Processing", "Tamil & English"],
    demo: "https://vaanix-ai-ld0u.onrender.com/",
    accent: "#6e56cf",
    kind: "audio",
  },
];

export const projects: Project[] = [...rawProjects].sort((a, b) =>
  a.title.localeCompare(b.title)
);

export const experiences = [
  {
    role: "Google Student Ambassador",
    org: "Google Student Ambassador – India",
    period: "May – October 2026",
    mode: "Remote · Villupuram, Tamil Nadu",
    description:
      "Engaged student developer communities through AI-focused learning sessions, creative activities, and technical events while facilitating peer learning around Google AI tools.",
    tags: ["Community", "Google AI tools", "Technical events"],
  },
  {
    role: "Cybersecurity Intern",
    org: "VEI TECHNOLOGIES INC.",
    period: "June 2026 · 1 month",
    mode: "On-site · Tindivanam, Tamil Nadu",
    description:
      "Completed a one-month cybersecurity internship focused on network security, Python socket programming, port scanning, and vulnerability-assessment fundamentals.",
    tags: ["Python", "Network security", "Port scanning", "Socket programming"],
  },
];

export const skills = [
  {
    group: "Languages",
    items: ["Python", "JavaScript", "TypeScript", "C++ (basic)", "Java (basic)"],
  },
  {
    group: "Development",
    items: [
      "React",
      "Next.js",
      "Node.js",
      "Express",
      "FastAPI",
      "Tailwind CSS",
      "SQLite",
      "REST APIs",
      "Git",
    ],
  },
  {
    group: "AI, APIs & Deployment",
    items: [
      "Google Gemini",
      "Hugging Face image APIs",
      "Twilio",
      "Razorpay",
      "PWA",
      "Render",
      "Vercel",
    ],
  },
  {
    group: "Security",
    items: [
      "Network security fundamentals",
      "Port scanning",
      "Python socket programming",
    ],
  },
];

export const certifications = [
  {
    title:
      "Google Student Ambassador 2026 — Certificate of Recognition (Semester 1)",
    issuer: "Google Student Ambassadors (India)",
    date: "November 2026",
    url: "",
  },
  {
    title: "AWS Academy Graduate — Cloud Foundations",
    issuer: "Amazon Web Services Training and Certification",
    date: "April 2025",
    url: "",
  },
];
