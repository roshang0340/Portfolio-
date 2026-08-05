import { GoogleGenerativeAI } from "@google/generative-ai";
import { PortfolioData, defaultPortfolioData } from "./defaultData";

export async function parseResumeAndBuildPortfolio({
  resumeContent,
  isImage,
  mimeType = "image/jpeg",
  githubUrl = "",
  linkedinUrl = "",
  apiKey = "",
  githubData = null,
}: {
  resumeContent: string; // base64 string if isImage is true, otherwise plain text resume content
  isImage: boolean;
  mimeType?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  apiKey?: string;
  githubData?: any;
}): Promise<PortfolioData> {
  const activeApiKey = apiKey || process.env.GEMINI_API_KEY;

  if (!activeApiKey) {
    // If no API key is provided, we return default or simulated enhanced data
    console.warn("No Gemini API key available, using simulation mode.");
    return simulateDataEnhancement(resumeContent, githubUrl, linkedinUrl, githubData);
  }

  const genAI = new GoogleGenerativeAI(activeApiKey);
  // Using gemini-2.5-flash which is extremely fast and capable
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const systemInstructions = `
You are a premium career development AI and designer. You parse resumes, GitHub profiles, and LinkedIn details, and transform them into a premium, state-of-the-art developer portfolio JSON.
You must output a single JSON object matching the TypeScript interface below:

interface Project {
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

interface Experience {
  role: string;
  company: string;
  companyLogo?: string;
  duration: string;
  achievements: string[]; // 3-4 bullet points with strong, metric-focused phrasing
}

interface Education {
  degree: string;
  institution: string;
  duration: string;
  details: string[];
}

interface SkillGroup {
  category: string;
  skills: string[]; // e.g. Frontend Development, Backend, Cloud, Soft Skills, etc.
}

interface Certification {
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

interface Achievement {
  title: string;
  value: string; // e.g. "2+", "8.4", "15+", "500+"
  description: string; // concise description of the metric
}

interface Testimonial {
  name: string;
  role: string;
  company: string;
  text: string;
}

interface PortfolioData {
  name: string;
  title: string; // e.g. "Full-Stack AI Developer"
  animatedTitles: string[]; // 4 distinct titles representing core stack and expertise
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  avatarUrl: string;
  bio: string; // short 1-2 sentence profile hook (under 120 chars)
  aboutText: string; // high-quality professional bio summarizing strengths and goals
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

Instructions for parsing and writing:
1. Rewrite all text professionally in English. Fix any grammar and improve structure.
2. Experience points should start with strong action verbs (e.g. Architected, Engineered, Developed, Deployed, Optimised).
3. If Github data is provided, combine GitHub projects and stars with the resume projects. Ensure techStack arrays are correct.
4. Set featured = true for the top 2-3 projects.
5. In SkillGroups, group technology tags logically into categories like "Frontend", "Backend", "AI & Cloud", "Programming Languages", etc.
6. Create 3-4 Achievement cards with values and descriptions.
7. Fill stats using the parsed info or Github data.
`;

  let prompt = `Analyze the uploaded resume and construct the portfolio data.
GitHub URL: ${githubUrl}
LinkedIn URL: ${linkedinUrl}
`;

  if (githubData) {
    prompt += `\nGitHub Profile Data: ${JSON.stringify(githubData)}`;
  }

  try {
    let result;

    if (isImage) {
      // resumeContent is a base64 string
      const filePart = {
        inlineData: {
          data: resumeContent.split(",")[1] || resumeContent,
          mimeType: mimeType,
        },
      };

      result = await model.generateContent([
        systemInstructions,
        filePart,
        prompt,
      ]);
    } else {
      // resumeContent is plain text
      result = await model.generateContent([
        systemInstructions,
        `Resume Text Content:\n${resumeContent}`,
        prompt,
      ]);
    }

    const responseText = result.response.text();
    const data = JSON.parse(responseText) as PortfolioData;
    return data;
  } catch (error) {
    console.error("Error communicating with Gemini API:", error);
    // Return simulated enhancement on failure
    return simulateDataEnhancement(
      isImage ? "Image Resume" : resumeContent,
      githubUrl,
      linkedinUrl,
      githubData
    );
  }
}

function simulateDataEnhancement(
  resumeContent: string,
  githubUrl: string,
  linkedinUrl: string,
  githubData: any
): PortfolioData {
  // If the user inputs Roshan G's profiles, return Roshan G's default data
  const isRoshan =
    githubUrl.toLowerCase().includes("roshang0340") ||
    resumeContent.toLowerCase().includes("roshan") ||
    linkedinUrl.toLowerCase().includes("roshan-g");

  if (isRoshan) {
    const data = { ...defaultPortfolioData };
    if (githubData) {
      data.stats.followersCount = String(githubData.followers || data.stats.followersCount);
      data.stats.projectsCount = String(githubData.public_repos || data.stats.projectsCount);
      data.avatarUrl = githubData.avatar_url || data.avatarUrl;
    }
    return data;
  }

  // Generic parsed profile simulation
  const name = githubData?.name || githubData?.login || "Alex Developer";
  const login = githubData?.login || "alexdev";
  const finalGithubUrl = githubUrl || `https://github.com/${login}`;
  const avatarUrl = githubData?.avatar_url || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80";

  return {
    name,
    title: "Full-Stack Software Engineer",
    animatedTitles: [
      "Full-Stack Software Engineer",
      "Solutions Architect",
      "AI Integration Engineer",
      "Open Source Contributor"
    ],
    email: "contact@alexdeveloper.dev",
    phone: "+1 (555) 019-2834",
    linkedinUrl: linkedinUrl || "https://linkedin.com",
    githubUrl: finalGithubUrl,
    avatarUrl,
    bio: "Passionate developer focused on building high-performance web applications and AI-driven products.",
    aboutText: `I am a skilled Software Engineer with experience developing full-stack web applications. I love solving complex technical challenges, refining UX design, and automating processes using cloud and generative AI solutions. My toolkit includes React, Node.js, TypeScript, and AWS.`,
    stats: {
      experienceYears: "3+",
      projectsCount: String(githubData?.public_repos || "15+"),
      githubStars: String(githubData?.stars || "24"),
      commitsCount: "680+",
      followersCount: String(githubData?.followers || "120")
    },
    skills: [
      {
        category: "Frontend Development",
        skills: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit"]
      },
      {
        category: "Backend & Database",
        skills: ["Node.js", "Express.js", "REST APIs", "PostgreSQL", "MongoDB"]
      },
      {
        category: "Cloud & Devops",
        skills: ["AWS", "Docker", "GitHub Actions", "Vercel", "Linux"]
      },
      {
        category: "Soft Skills",
        skills: ["Technical Leadership", "Agile Methodologies", "Communication", "Problem Solving"]
      }
    ],
    experiences: [
      {
        role: "Senior Software Engineer",
        company: "SaaS Innovation Lab",
        duration: "2024 - Present",
        achievements: [
          "Led development of a high-traffic e-commerce system using Next.js and Tailwind CSS, increasing page speeds by 40%.",
          "Designed scalable Express microservices deployed on AWS ECS, servicing over 50,000 active daily users.",
          "Implemented automated CI/CD pipelines via GitHub Actions, reducing deployment errors by 25%."
        ]
      },
      {
        role: "Full-Stack Developer",
        company: "TechSolutions Group",
        duration: "2022 - 2024",
        achievements: [
          "Developed custom dashboards for client reporting using React, Chart.js, and Node.js backend.",
          "Optimized slow PostgreSQL database queries, reducing API response latency by 150ms.",
          "Collaborated closely with designers to build fully responsive Web Content Accessibility Guidelines (WCAG) compliant interfaces."
        ]
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        institution: "Tech State University",
        duration: "2018 - 2022",
        details: [
          "Graduated with Honors, GPA: 3.8 / 4.0",
          "Specialized in Software Engineering and Distributed Systems."
        ]
      }
    ],
    projects: [
      {
        name: "DevSphere Portal",
        description: "A collaborative portal for developers to share snippets and track issues in real-time.",
        longDescription: "A full-stack collaborative platform built to streamline engineering workflows. Features secure JWT auth, real-time comment synchronization, Markdown rendering, and an interactive kanban board.",
        techStack: ["React", "TypeScript", "Node.js", "MongoDB", "Socket.io"],
        githubUrl: finalGithubUrl,
        stars: 15,
        forks: 4,
        featured: true,
        category: "Collab Tool"
      },
      {
        name: "AI Prompt Flow",
        description: "Visual node-based builder to chain and optimize LLM prompts with semantic caching.",
        longDescription: "An advanced tool allowing developers to chain prompts using a visual drag-and-drop editor. Integrates OpenAI and Gemini APIs, saving token costs by caching common questions in a Redis database.",
        techStack: ["Next.js", "Tailwind CSS", "FastAPI", "Gemini", "Redis"],
        githubUrl: finalGithubUrl,
        stars: 9,
        forks: 2,
        featured: true,
        category: "AI Tool"
      }
    ],
    certifications: [
      {
        name: "AWS Certified Developer – Associate",
        issuer: "Amazon Web Services",
        date: "2025"
      }
    ],
    achievements: [
      {
        title: "Total Commits",
        value: "680+",
        description: "Active Open Source Contribution"
      },
      {
        title: "Product Launches",
        value: "4",
        description: "Apps successfully running in production"
      },
      {
        title: "API Speedup",
        value: "35%",
        description: "Optimized response times across services"
      }
    ],
    testimonials: [
      {
        name: "Sarah Jenkins",
        role: "Engineering Manager",
        company: "SaaS Innovation Lab",
        text: "Alex has a rare ability to understand complex backend architecture while keeping user experience at the forefront. A fantastic team member!"
      }
    ],
    languages: ["English (Native)", "Spanish (Conversational)"],
    interests: ["Artificial Intelligence", "Photography", "Backpacking"]
  };
}
