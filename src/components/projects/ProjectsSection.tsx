"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Download, Github } from "lucide-react";
import type { Project } from "@/lib/content";
import ProjectVisual from "./ProjectVisual";

interface ProjectsSectionProps {
  projects: Project[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sortedProjects = [...projects].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="bg-[#f7f6f2] text-[#14151a] py-20 sm:py-28 border-y border-[#e7e4dc]"
    >
      <div className="page-width">
        {/* Section Heading */}
        <header className="max-w-3xl mb-14 sm:mb-16">
          <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5c4999] mb-4">
            PORTFOLIO / 2026
          </p>
          <h2
            id="projects-heading"
            className="font-display text-[38px] sm:text-[48px] lg:text-[56px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#121318] mb-5"
          >
            My Projects
          </h2>
          <p className="font-sans text-[16px] sm:text-[17px] leading-[1.68] text-[#3e414c] max-w-[66ch]">
            A collection of applications and intelligent systems I&apos;ve
            designed and developed, exploring practical problems through AI,
            full-stack engineering, and thoughtful product design.
          </p>
        </header>

        {/* Responsive 3 / 2 / 1 Column Grid — Equal Importance, A–Z Order */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {sortedProjects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.45,
                delay: Math.min(index * 0.05, 0.25),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col h-full rounded-2xl border border-[#e3e0d7] bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#c8c0df] hover:shadow-[0_18px_38px_-16px_rgba(24,20,42,0.12)]"
            >
              <ProjectVisual kind={project.kind} title={project.title} />

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                {/* Category Label */}
                <span className="inline-block self-start font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#554296] mb-2.5">
                  {project.category}
                </span>

                {/* Project Title */}
                <h3 className="font-display text-[22px] sm:text-[24px] font-semibold leading-[1.24] tracking-[-0.02em] text-[#121318] mb-3">
                  {project.title}
                </h3>

                {/* Readable Summary */}
                <p className="font-sans text-[15px] sm:text-[16px] leading-[1.62] text-[#3d404c] mb-6">
                  {project.summary}
                </p>

                {/* Technology Stack Badges */}
                <ul
                  aria-label={`${project.title} technology stack`}
                  className="flex flex-wrap gap-2 mb-6 list-none p-0 m-0"
                >
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-[#dfddd4] bg-[#f4f3ee] px-2.5 py-1 font-sans text-[12px] sm:text-[13px] font-medium leading-snug text-[#272933]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                {/* Verified Actions Footer */}
                {(project.demo || project.apk || project.github) && (
                  <div className="mt-auto pt-5 border-t border-[#eceae2] flex flex-wrap items-center gap-3">
                    {project.demo && (
                      <a
                        href={project.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16171e] px-4 py-2.5 font-sans text-[14px] font-semibold text-[#faf9f5] transition-colors duration-200 hover:bg-[#31255a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e56cf]"
                      >
                        Live Demo
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                    {project.apk && (
                      <a
                        href={project.apk}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16171e] px-4 py-2.5 font-sans text-[14px] font-semibold text-[#faf9f5] transition-colors duration-200 hover:bg-[#31255a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e56cf]"
                      >
                        <Download size={15} aria-hidden="true" />
                        Download APK
                      </a>
                    )}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#cfccc3] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold text-[#16171e] transition-colors duration-200 hover:border-[#7c66c4] hover:bg-[#f6f4fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e56cf]"
                      >
                        <Github size={15} aria-hidden="true" />
                        GitHub
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
