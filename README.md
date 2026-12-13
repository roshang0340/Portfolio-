# Roshan G. — Portfolio Redesign V2

An independent **Next.js 16 + React 19 + TypeScript + Three.js** portfolio project, based on the stack and public information from `roshang0340/Portfolio-`. It is a **new, separate implementation**, not a byte-for-byte clone or replacement of the existing repository.

## What's included

- Hybrid dark hero / light editorial content / dark GitHub and footer.
- Procedural WebGL cinematic intro: 3D black-hole event horizon, particle accretion disk, star field, animated camera journey, cylinder-geometry wormhole shader; skip, first-view-per-tab, reduced motion and graceful fallback.
- Seven projects, with working links where provided. ComicCraft AI has source link only (no demo).
- Google Student Ambassador, cybersecurity internship, education, skill and certification sections.
- Live GitHub follower/repository counts fetched from the **public GitHub API** (no fabricated activity graph).
- Responsive navigation, accessible landmarks, meta tags, sitemap and robots file.
- Safe contact links. No fake email form or secret keys embedded in client code.

## Run locally

Requires Node.js 20.9+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Run checks:

```bash
npm test
npm run lint
npm run build
```

> Note: This archive was generated in an environment without npm registry/network access. Automated content tests were run, but npm install, lint and Next production build could not be executed here. Please run those locally before deploying.

## Deploy / push safely

**Do not copy this project over the existing main branch without reviewing differences.**

Recommended path, with the existing repo already cloned:

```bash
cd Portfolio-
git checkout main
git pull origin main
git checkout -b portfolio-redesign-v2
mkdir -p redesign-v2
# Unzip/copy the contents of Portfolio-Redesign-V2 into redesign-v2/
git add redesign-v2
git commit -m "Add standalone hybrid portfolio redesign v2"
git push -u origin portfolio-redesign-v2
```

Because it is a nested Next.js project, run it using `cd redesign-v2 && npm install && npm run dev`. A deployed root project will still use the **old site** until you explicitly change deployment configuration. If you want to REPLACE your existing site, first review and migrate its features, then update the selected deploy branch/site base directory **only with approval**.

## Before publishing

1. Check descriptions/technology claims against each project repository. Deliberately conservative summaries are used where live feature verification wasn't available.
2. Add actual project screenshots; visual cards are **original CSS illustrations**, not real application captures.
3. Put your real résumé at `public/resume.pdf` and wire its link in `src/lib/content.ts` only if you have the PDF.
4. Add `NEXT_PUBLIC_CONTACT_EMAIL` to `.env.local` or environment settings if you'd like a direct mail link. Do not set private API keys with `NEXT_PUBLIC_`.
5. Verify credential issuer URLs before adding individual credential buttons; listing text currently comes from the supplied LinkedIn screenshots.
6. Validate responsive behavior and splash performance on an actual low-powered phone; reduce particle counts if needed.
7. GitHub public API can be rate-limited; unavailable metrics display a dash, not invented values.

## Project layout

```
src/app/          Page, metadata, SEO and global styles
src/components/   Portfolio interface and WebGL intro
src/lib/          Curated project and profile content
public/           Favicon and your future assets
tests/            Content integrity tests
```

## Important limitations

- No backend contact submission, CMS or portfolio generator is included in this standalone redesign.
- Splash is a stylized real-time 3D artistic visualization, not an astrophysically correct general relativistic simulation.
- No production Netlify deployment was made.
