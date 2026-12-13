"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDot,
  Code2,
  Download,
  Github,
  GraduationCap,
  Layers3,
  Linkedin,
  Mail,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import CinematicSplash from "./CinematicSplash";
import ProjectsSection from "./projects/ProjectsSection";
import {
  certifications,
  experiences,
  profile,
  projects,
  skills,
} from "@/lib/content";

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const nav = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function shouldShowIntroOnClient(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export default function Portfolio() {
  const hydrated = useIsHydrated();
  const [dismissed, setDismissed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [github, setGithub] = useState<{
    public_repos: number;
    followers: number;
  } | null>(null);

  const showIntro = hydrated && !dismissed && shouldShowIntroOnClient();

  const complete = useCallback(() => {
    delete document.documentElement.dataset.introPending;
    setDismissed(true);
  }, []);

  useEffect(() => {
    if (hydrated && !showIntro) {
      delete document.documentElement.dataset.introPending;
    }
  }, [hydrated, showIntro]);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("https://api.github.com/users/roshang0340", {
      signal: ctrl.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => {
        if (!r.ok) throw new Error("GitHub API unavailable");
        return r.json();
      })
      .then((data) => {
        if (
          typeof data.public_repos === "number" &&
          typeof data.followers === "number"
        ) {
          setGithub({
            public_repos: data.public_repos,
            followers: data.followers,
          });
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const heroRevealed = hydrated && !showIntro;

  return (
    <MotionConfig reducedMotion="user">
      {showIntro && <CinematicSplash onFinish={complete} />}

      <header className="site-header">
        <a
          className="brand brand-profile"
          href="#home"
          aria-label="Roshan G. homepage"
        >
          <span className="brand-avatar-wrap">
            <Image
              src="/images/profile.jpg"
              alt="Roshan G."
              width={48}
              height={48}
              className="brand-avatar"
              priority
            />
          </span>
        </a>

        <a href="#home" className="header-gypsy" aria-label="GYPSY">
          GYPSY
        </a>

        <div className="header-right">
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((x) => (
              <a key={x.href} href={x.href}>
                {x.label}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <a className="nav-cta" href="#contact">
              Let&apos;s connect <ArrowUpRight size={15} />
            </a>
            <button
              className="menu-button"
              onClick={() => setMenu(!menu)}
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {nav.map((x) => (
            <a key={x.href} href={x.href} onClick={() => setMenu(false)}>
              {x.label}
              <ArrowUpRight size={17} />
            </a>
          ))}
        </nav>
      )}

      <main id="home">
        <section className="hero dark-section">
          <div className="hero-bg-media" aria-hidden="true" />
          <div className="hero-bg-scrim" aria-hidden="true" />
          <div className="hero-grid" aria-hidden="true" />
          <motion.div
            initial={false}
            animate={
              heroRevealed
                ? { opacity: 1, y: 0 }
                : { opacity: 0.99, y: 0 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="hero-content page-width"
          >
            <a href="#contact" className="availability">
              <span className="status-dot" /> OPEN TO INTERNSHIP OPPORTUNITIES{" "}
              <ArrowUpRight size={13} />
            </a>
            <p className="hero-eyebrow">
              ROSHAN G. · FULL-STACK DEVELOPER &amp; AI PRODUCT BUILDER
            </p>
            <h1>
              Building ideas
              <br />
              into <em>impact.</em>
            </h1>
            <p className="hero-description">
              Full-Stack Developer &amp; AI Product Builder creating thoughtful,
              practical digital experiences.
            </p>
            <div className="hero-buttons">
              <a className="btn btn-primary" href="#projects">
                Explore my work <ArrowUpRight size={17} />
              </a>
              <a className="btn btn-outline" href="#about">
                Get to know me <ArrowRight size={17} />
              </a>
              {profile.resume && (
                <a
                  className="btn btn-outline"
                  href={profile.resume}
                  download="Roshan_G_Resume.pdf"
                >
                  <Download size={16} /> Download CV
                </a>
              )}
            </div>
            <div className="hero-bottom">
              <span>
                SCROLL TO EXPLORE <ArrowDown size={15} />
              </span>
              <span>INDIA · AVAILABLE REMOTELY</span>
            </div>
          </motion.div>
        </section>

        <section id="about" className="section light-section">
          <div className="page-width">
            <div className="section-head">
              <span className="eyebrow">01 / THE PERSON BEHIND THE CODE</span>
              <h2>
                Curiosity, engineered
                <br />
                with <em>intention.</em>
              </h2>
            </div>
            <div className="about-grid">
              <div className="about-story">
                <p className="large-copy">{profile.bio}</p>
                <p>
                  From intelligent applications to everyday productivity tools,
                  I enjoy working across the stack—from a first sketch to a
                  usable, deployed product.
                </p>
                <div className="socials">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github size={17} /> GitHub <ArrowUpRight size={14} />
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin size={17} /> LinkedIn <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
              <div className="about-panel">
                <div className="panel-top">
                  <Layers3 size={23} />
                  <span>AT A GLANCE</span>
                </div>
                <div className="about-stat">
                  <strong>07</strong>
                  <span>SHIPPED &amp; CURATED BUILDS</span>
                </div>
                <div className="panel-rule" />
                <div className="about-stat">
                  <strong>2028</strong>
                  <span>EXPECTED GRADUATION</span>
                </div>
                <div className="panel-rule" />
                <div className="panel-small">
                  <CircleDot size={16} />
                  <span>Google Student Ambassador · 2026</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <ProjectsSection projects={projects} />

        <section id="experience" className="section ivory-section">
          <div className="page-width">
            <div className="section-head">
              <span className="eyebrow">03 / EXPERIENCE &amp; LEARNING</span>
              <h2>
                Built through <em>doing.</em>
              </h2>
            </div>
            <div className="experience-layout">
              <div className="timeline">
                {experiences.map((x, i) => (
                  <div className="experience-entry" key={x.role}>
                    <div className="timeline-index">0{i + 1}</div>
                    <div>
                      <span className="eyebrow small">{x.period}</span>
                      <h3>{x.role}</h3>
                      <div className="entry-org">
                        {x.org} · {x.mode}
                      </div>
                      <p>{x.description}</p>
                      <div className="tech-tags">
                        {x.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="education-card">
                <GraduationCap size={29} />
                <span className="eyebrow small">EDUCATION</span>
                <h3>{profile.education.institution}</h3>
                <p>{profile.education.degree}</p>
                <div>{profile.education.university}</div>
                <strong>{profile.education.years}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="section light-section">
          <div className="page-width">
            <div className="section-head">
              <span className="eyebrow">04 / THE TOOLKIT</span>
              <h2>
                Tools are means.
                <br />
                <em>Outcomes matter.</em>
              </h2>
            </div>
            <div className="skills-grid">
              {skills.map((x, i) => (
                <div className="skill-block" key={x.group}>
                  <div className="skill-top">
                    <Code2 size={25} />
                    <span>0{i + 1}</span>
                  </div>
                  <h3>{x.group}</h3>
                  <div className="skill-items">
                    {x.items.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section credentials-section ivory-section">
          <div className="page-width">
            <div className="section-head">
              <span className="eyebrow">05 / CREDENTIALS &amp; COMMUNITY</span>
              <h2>
                Always <em>learning.</em>
              </h2>
            </div>
            <div className="credentials-grid">
              {certifications.map((c) => (
                <article className="credential" key={c.title}>
                  <ShieldCheck size={26} />
                  <div>
                    <span className="eyebrow small">{c.date}</span>
                    <h3>{c.title}</h3>
                    <p>{c.issuer}</p>
                  </div>
                </article>
              ))}
              <a
                className="credential credly-card"
                href={profile.credly}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Check size={26} />
                <div>
                  <span className="eyebrow small">DIGITAL CREDENTIALS</span>
                  <h3>Explore my Credly profile</h3>
                  <p>
                    Browse credentials and individual issuer details{" "}
                    <ArrowUpRight size={14} />
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>

        <section className="section github-section dark-section">
          <div className="page-width github-layout">
            <div>
              <span className="eyebrow light">06 / BUILDING IN PUBLIC</span>
              <h2>
                Code tells
                <br />a <em>story.</em>
              </h2>
              <p>
                Explore repositories, experiments and ongoing work directly on
                GitHub. Numbers shown here, when available, are fetched from the
                public GitHub API—not generated or estimated.
              </p>
              <a
                className="btn btn-outline"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore GitHub <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="github-panel">
              <Github size={33} />
              <h3>@roshang0340</h3>
              <div className="github-numbers">
                <div>
                  <strong>{github ? github.public_repos : "—"}</strong>
                  <span>PUBLIC REPOS</span>
                </div>
                <div>
                  <strong>{github ? github.followers : "—"}</strong>
                  <span>FOLLOWERS</span>
                </div>
              </div>
              <p>
                {github
                  ? "Live public API metrics"
                  : "GitHub metrics unavailable; visit profile for current data."}
              </p>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact-section light-section">
          <div className="page-width contact-layout">
            <div>
              <span className="eyebrow">07 / WHAT&apos;S NEXT?</span>
              <h2>
                Have an idea?
                <br />
                <em>Let&apos;s build.</em>
              </h2>
              <p>
                Open to internships, collaboration and conversations about
                meaningful digital products.
              </p>
              <div className="contact-links">
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin size={20} /> Connect on LinkedIn{" "}
                  <ArrowUpRight size={16} />
                </a>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={20} /> Browse GitHub <ArrowUpRight size={16} />
                </a>
                {profile.resume && (
                  <a href={profile.resume} download="Roshan_G_Resume.pdf">
                    <Download size={20} /> Download CV{" "}
                    <ArrowUpRight size={16} />
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`}>
                    <Mail size={20} /> Send an email{" "}
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </div>
            <a
              className="contact-art"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Good ideas begin with a conversation — message Roshan G. on LinkedIn"
            >
              <div className="contact-art-circle">
                <ArrowUpRight size={66} strokeWidth={1} />
              </div>
              <span>GOOD IDEAS BEGIN WITH A CONVERSATION</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="footer dark-section">
        <div className="page-width footer-grid">
          <a className="brand" href="#home">
            R<span>.</span>G
          </a>
          <span>
            © {new Date().getFullYear()} Roshan G. · Designed with intention.
          </span>
          <a href="#home">
            Back to top <ArrowUpRight size={15} />
          </a>
        </div>
      </footer>
    </MotionConfig>
  );
}
