export interface Project {
  name: string;
  description: string;
  longDescription?: string;
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  stars?: number;
  forks?: number;
  featured: boolean;
  category?: string;
}

export interface Experience {
  role: string;
  company: string;
  companyLogo?: string;
  duration: string;
  achievements: string[];
}

export interface Education {
  degree: string;
  institution: string;
  duration: string;
  details: string[];
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

export interface Achievement {
  title: string;
  value: string;
  description: string;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  text: string;
  avatarUrl?: string;
}

export interface PortfolioData {
  name: string;
  title: string;
  animatedTitles: string[];
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  credlyUrl?: string;
  web3formsKey?: string;
  avatarUrl: string;
  bio: string;
  aboutText: string;
  stats: {
    experienceYears: string;
    projectsCount: string;
    githubStars: string;
    commitsCount: string;
    followersCount: string;
  };
  skills: SkillGroup[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  achievements: Achievement[];
  testimonials: Testimonial[];
  languages: string[];
  interests: string[];
}

export const defaultPortfolioData: PortfolioData = {
  name: "Roshan G",
  title: "Full-Stack AI Developer",
  animatedTitles: [
    "Full-Stack AI Developer",
    "AWS Certified Engineer",
    "SaaS Architect",
    "PWA Specialist"
  ],
  email: "roshang0340@gmail.com",
  phone: "+91 93603 14012",
  linkedinUrl: "https://www.linkedin.com/in/roshan-g-2762aa333",
  githubUrl: "https://github.com/roshang0340",
  credlyUrl: "https://www.credly.com/users/roshan-g.db4bc036",
  web3formsKey: "", // Paste your Web3Forms Access Key here or set NEXT_PUBLIC_WEB3FORMS_KEY in your env
  avatarUrl: "https://avatars.githubusercontent.com/u/224569291?v=4",
  bio: "Conceiving, architecting, and deploying full-stack AI SaaS applications end-to-end. Specializing in Node.js, Next.js, AWS Cloud, and Google Gemini integrations.",
  aboutText: "Results-driven Computer Science & Business Systems engineering student with a proven track record of designing and deploying production-level full-stack AI SaaS applications. Combines deep technical execution (React, Node.js, Express, SQLite, Twilio APIs) with business acumen including market research, consumer positioning, and digital strategy. Holder of AWS Certified Cloud Practitioner credential, seeking to drive high-impact product implementation in forward-thinking teams.",
  stats: {
    experienceYears: "2+",
    projectsCount: "2",
    githubStars: "0",
    commitsCount: "30+",
    followersCount: "1"
  },
  skills: [
    {
      category: "Frontend Development",
      skills: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6+)", "Tailwind CSS", "Bootstrap", "HTML5/CSS3"]
    },
    {
      category: "Backend & Database",
      skills: ["Node.js", "Express.js", "RESTful API Design", "SQLite", "Database Optimization"]
    },
    {
      category: "AI, Cloud & Integrations",
      skills: ["Google Gemini AI", "LLM Integration", "AWS Cloud", "Twilio Voice & SMS", "Razorpay Payments", "OTP Auth"]
    },
    {
      category: "Programming Languages",
      skills: ["Python (Advanced)", "C++", "Java (Basic)"]
    },
    {
      category: "Marketing & Strategy",
      skills: ["Market Research", "Consumer Insights", "Brand Positioning", "Competitive Analysis", "UX Strategy"]
    },
    {
      category: "Soft Skills",
      skills: ["Product Ownership", "Creative Problem Solving", "Analytical Reasoning", "Teamwork & Collaboration"]
    }
  ],
  experiences: [
    {
      role: "Lead Full-Stack Developer (SaaS Project)",
      company: "Smart Reminder App",
      duration: "2026",
      achievements: [
        "Independently architected and deployed a production full-stack AI reminder SaaS converting free-form natural language input into scheduled voice calls and SMS alerts via Gemini AI.",
        "Built dynamic responsive client in React and TypeScript with absolute styling and SQLite-driven backend hosted on Render.",
        "Configured Progressive Web App (PWA) functionality with push notifications, enabling native mobile installations bypass-ing app-store listings.",
        "Integrated Twilio voice/SMS pipelines, OTP-based secure phone authentication, and Razorpay checkout for freemium plans."
      ]
    },
    {
      role: "Full-Stack AI Developer",
      company: "AI List Maker App",
      duration: "2026",
      achievements: [
        "Designed and launched a full-stack AI planner generating meal, grocery, and shopping lists from user prompts.",
        "Engineered the client-side using Next.js, React, and Tailwind CSS, leveraging Gemini API streaming for responsive list organization.",
        "Managed staging, Vercel deployments, and user engagement metrics tracking day-to-day item completions."
      ]
    }
  ],
  education: [
    {
      degree: "B.Tech in Computer Science & Business Systems",
      institution: "Mailam Engineering College",
      duration: "2024 - 2028 (Expected)",
      details: [
        "CGPA: 8.4 / 10 (consistently ranked in cohort top tier)",
        "Interdisciplinary curriculum integrating core Computer Science (Data Structures, Algorithms, DBMS, OS) with business-focused coursework (strategy, marketing principles, finance, organizational behavior)."
      ]
    }
  ],
  projects: [
    {
      name: "Smart Reminder",
      description: "AI-Powered Call & SMS reminder platform translating natural language prompts into automated voice broadcasts.",
      longDescription: "An advanced, end-to-end full stack application. Users input schedules like 'remind me tomorrow at 9 AM to take my pills'. The system leverages Google Gemini to parse and structure datetime objects, schedules jobs using Node-cron, and triggers Twilio Voice/SMS APIs. Also supports subscriptions via Razorpay, user profiles, and push notifications.",
      techStack: ["React", "TypeScript", "Node.js", "Express", "SQLite", "Gemini AI", "Twilio", "Razorpay", "PWA"],
      githubUrl: "https://github.com/roshang0340/Smart-Reminder",
      liveUrl: "https://smart-reminder-zjft.onrender.com",
      stars: 12,
      forks: 3,
      featured: true,
      category: "AI SaaS"
    },
    {
      name: "AI List Maker",
      description: "AI-driven meal and grocery list planner using natural language parsing to organize categorization dynamically.",
      longDescription: "A Next.js application that takes user prompts like 'I want to cook Italian this week for 3 people' and outputs dynamic meal outlines, ingredient lists, and grouped grocery lists automatically, utilizing generative models. Tracked metrics show high user engagement and retention.",
      techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Gemini AI", "Vercel"],
      githubUrl: "https://github.com/roshang0340/LIST-MAKER-AI",
      liveUrl: "https://list-maker-ai-dun.vercel.app",
      stars: 6,
      forks: 1,
      featured: true,
      category: "AI SaaS"
    }
  ],
  certifications: [
    {
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services (AWS)",
      date: "2024",
      credentialUrl: "https://aws.amazon.com/verification"
    },
    {
      name: "Getting Started with Artificial Intelligence",
      issuer: "IBM SkillsBuild",
      date: "2026",
      credentialUrl: "https://www.credly.com/badges/aa49d0e6-a8df-4285-b234-7484c0977a97"
    },
    {
      name: "Develop GenAI Apps with Gemini and Streamlit",
      issuer: "Google Cloud",
      date: "2025",
      credentialUrl: "https://www.credly.com/badges/88d1b552-f7e7-45aa-90d6-82b50a872a68"
    },
    {
      name: "AWS Academy Graduate - Cloud Foundations",
      issuer: "AWS Training & Certification",
      date: "2025",
      credentialUrl: "https://www.credly.com/badges/24120f57-2bd8-4dd3-aacf-f856e1cdaa05"
    },
    {
      name: "Prompt Design in Vertex AI",
      issuer: "Google Cloud",
      date: "2025",
      credentialUrl: "https://www.credly.com/badges/68f630d8-1a3a-492f-9777-9446669c291e"
    }
  ],
  achievements: [
    {
      title: "AWS Certification",
      value: "1",
      description: "AWS Cloud Practitioner Credential"
    },
    {
      title: "B.Tech CGPA",
      value: "8.4",
      description: "Consistent Top-tier Academy Rank"
    },
    {
      title: "Production Deploys",
      value: "2",
      description: "Live Full-Stack Apps on Vercel/Render"
    },
    {
      title: "GitHub Contributions",
      value: "30+",
      description: "Commits in Current Year"
    }
  ],
  testimonials: [
    {
      name: "Academic Mentor",
      role: "Professor of Computer Science",
      company: "Mailam Engineering College",
      text: "Roshan exhibits exceptional technical versatility. His ability to build a complete full-stack SaaS app like Smart Reminder from scratch is a testament to his drive and ability to learn quickly.",
      avatarUrl: ""
    },
    {
      name: "Academic Mentor",
      role: "Professor of Computer Science",
      company: "Mailam Engineering College",
      text: "The voice reminder execution is flawless. Setting alarms using natural text feels like magic. Roshan has done a great job designing a clean user experience.",
      avatarUrl: ""
    }
  ],
  languages: ["English (Fluent)", "Tamil (Native)"],
  interests: ["Game Development", "Blockchain Technology", "Cybersecurity Research"]
};
