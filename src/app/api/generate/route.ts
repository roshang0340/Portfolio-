import { NextRequest, NextResponse } from "next/server";
import { parseResumeAndBuildPortfolio } from "@/lib/gemini";

// Helper to extract username from github URL
function extractGithubUsername(url: string): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/([a-zA-Z0-9-._]+)/i);
  return match ? match[1] : null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { githubUrl, linkedinUrl, resumeContent, isImage, mimeType, apiKey } = body;

    let githubData = null;
    const username = extractGithubUsername(githubUrl);

    if (username) {
      try {
        const headers: Record<string, string> = {
          Accept: "application/vnd.github.v3+json",
        };
        if (process.env.GITHUB_TOKEN) {
          headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
        }

        // Fetch profile
        const profileRes = await fetch(`https://api.github.com/users/${username}`, { headers });
        if (profileRes.ok) {
          const profile = await profileRes.json();
          // Fetch repos
          const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=15&sort=updated`, { headers });
          let repos = [];
          if (reposRes.ok) {
            repos = await reposRes.json();
          }

          githubData = {
            name: profile.name,
            login: profile.login,
            avatar_url: profile.avatar_url,
            followers: profile.followers,
            public_repos: profile.public_repos,
            repos: repos.map((r: any) => ({
              name: r.name,
              description: r.description,
              language: r.language,
              stargazers_count: r.stargazers_count,
              forks_count: r.forks_count,
              homepage: r.homepage,
            })),
          };
        }
      } catch (err) {
        console.error("Failed to fetch github details during portfolio generation:", err);
      }
    }

    // Call Gemini to parse and enhance the portfolio content
    const portfolio = await parseResumeAndBuildPortfolio({
      resumeContent: resumeContent || "",
      isImage: !!isImage,
      mimeType: mimeType || "image/jpeg",
      githubUrl: githubUrl || "",
      linkedinUrl: linkedinUrl || "",
      apiKey: apiKey || "",
      githubData,
    });

    return NextResponse.json({ portfolio });
  } catch (error: any) {
    console.error("Error in generate API endpoint:", error);
    return NextResponse.json({ error: error.message || "Failed to generate portfolio" }, { status: 500 });
  }
}
export const maxDuration = 60; // Next.js dynamic routing configuration for serverless functions if deployed
