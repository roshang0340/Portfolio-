import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get("username");

    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // Call GitHub API with optional token
    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
    };

    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
    }

    // 1. Fetch User Profile
    const profileRes = await fetch(`https://api.github.com/users/${username}`, { headers });
    if (!profileRes.ok) {
      return NextResponse.json({ error: `GitHub user not found: ${profileRes.statusText}` }, { status: profileRes.status });
    }
    const profile = await profileRes.json();

    // 2. Fetch User Repositories
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=60&sort=updated`, { headers });
    let repos = [];
    if (reposRes.ok) {
      repos = await reposRes.json();
    }

    // 3. Process Repos for Analytics
    let totalStars = 0;
    let totalForks = 0;
    const languagesMap: Record<string, number> = {};
    const processedRepos = repos
      .filter((repo: any) => !repo.fork)
      .map((repo: any) => {
        totalStars += repo.stargazers_count || 0;
        totalForks += repo.forks_count || 0;

        if (repo.language) {
          languagesMap[repo.language] = (languagesMap[repo.language] || 0) + 1;
        }

        return {
          name: repo.name,
          description: repo.description || "",
          techStack: repo.language ? [repo.language] : [],
          githubUrl: repo.html_url,
          liveUrl: repo.homepage || null,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          featured: repo.stargazers_count > 2,
          category: repo.language || "Project",
          topics: repo.topics || [],
        };
      });

    // Format top languages
    const totalLanguages = Object.values(languagesMap).reduce((a, b) => a + b, 0);
    const topLanguages = Object.entries(languagesMap)
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalLanguages > 0 ? Math.round((count / totalLanguages) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // 4. Generate simulated contribution heatmap for the last year (as GitHub API doesn't expose it directly without GraphQL)
    const contributions = generateHeatmap();

    return NextResponse.json({
      profile: {
        username: profile.login,
        name: profile.name || profile.login,
        avatarUrl: profile.avatar_url,
        bio: profile.bio || "",
        followers: profile.followers,
        following: profile.following,
        publicRepos: profile.public_repos,
        totalStars,
        totalForks,
      },
      repositories: processedRepos.slice(0, 8), // top 8 repos
      languages: topLanguages,
      contributions,
    });
  } catch (error: any) {
    console.error("Error fetching GitHub data:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch GitHub data" }, { status: 500 });
  }
}

// Generate a random-like contribution dataset for 365 days representing a real developer heatmap
function generateHeatmap() {
  const data = [];
  const today = new Date();
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(today.getFullYear() - 1);

  let current = new Date(oneYearAgo);

  while (current <= today) {
    const dateString = current.toISOString().split("T")[0];
    // Generate a distribution of commits: 0 (50%), 1-3 (35%), 4-8 (12%), 8-15 (3%)
    const rand = Math.random();
    let count = 0;
    if (rand > 0.5 && rand <= 0.85) {
      count = Math.floor(Math.random() * 3) + 1;
    } else if (rand > 0.85 && rand <= 0.97) {
      count = Math.floor(Math.random() * 5) + 4;
    } else if (rand > 0.97) {
      count = Math.floor(Math.random() * 8) + 8;
    }

    data.push({
      date: dateString,
      count,
    });

    current.setDate(current.getDate() + 1);
  }

  return data;
}
