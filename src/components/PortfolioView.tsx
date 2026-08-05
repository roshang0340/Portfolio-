"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Mail, Phone, ExternalLink,
  Briefcase, GraduationCap, Award, Code, Cloud, Database,
  Cpu, Layers, MessageSquare, Calendar, ChevronRight, Star,
  GitFork, ChevronLeft, Download, User, Menu, X, ArrowUpRight,
  Send, ShieldCheck
} from "lucide-react";
import { Github, Linkedin } from "@/components/icons";
import { PortfolioData } from "@/lib/defaultData";
import ThreeCanvas from "./ThreeCanvas";

interface PortfolioViewProps {
  data: PortfolioData;
  onOpenBuilder: () => void;
}

// Sub-component for counting numbers
function Counter({ value, description }: { value: string; description: string }) {
  const [count, setCount] = useState(0);
  const target = parseFloat(value.replace(/[^0-9.]/g, ""));
  const suffix = value.replace(/[0-9.]/g, "");

  useEffect(() => {
    let start = 0;
    const duration = 2000; // ms
    const startTime = performance.now();

    const updateCount = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad formula
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * target * 10) / 10;
      
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        setCount(target);
      }
    };

    requestAnimationFrame(updateCount);
  }, [target]);

  return (
    <div className="text-center p-6 glass-card rounded-2xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <h3 className="text-4xl sm:text-5xl font-extrabold text-gradient-purple-cyan font-sans tracking-tight mb-2">
        {count}
        {suffix}
      </h3>
      <p className="text-sm text-zinc-400 font-medium">{description}</p>
    </div>
  );
}

// Custom typing effect hook
function useTypingEffect(words: string[], speed: number = 80, delay: number = 2000) {
  const [text, setText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentWord = words[wordIdx % words.length];

    if (isDeleting) {
      timer = setTimeout(() => {
        setText(currentWord.substring(0, text.length - 1));
      }, speed / 2);
    } else {
      timer = setTimeout(() => {
        setText(currentWord.substring(0, text.length + 1));
      }, speed);
    }

    if (!isDeleting && text === currentWord) {
      timer = setTimeout(() => setIsDeleting(true), delay);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setWordIdx((prev) => prev + 1);
    }

    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIdx, words, speed, delay]);

  return text;
}

export default function PortfolioView({ data, onOpenBuilder }: PortfolioViewProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const typedTitle = useTypingEffect(data.animatedTitles, 100, 2500);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(data.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || data.web3formsKey;
    if (!accessKey) {
      setSubmitError("Please configure the Web3Forms Access Key in defaultData.ts (or NEXT_PUBLIC_WEB3FORMS_KEY in your env) to receive messages.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: contactForm.name,
          email: contactForm.email,
          message: contactForm.message,
          subject: `New Portfolio Message from ${contactForm.name}`
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setFormSubmitted(true);
        setContactForm({ name: "", email: "", message: "" });
        setTimeout(() => setFormSubmitted(false), 5000);
      } else {
        setSubmitError(result.message || "Failed to submit form. Please check your Access Key.");
      }
    } catch (err) {
      setSubmitError("Failed to dispatch query. Please check your internet connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Icon selector based on category name
  const getSkillIcon = (category: string) => {
    const name = category.toLowerCase();
    if (name.includes("front")) return <Code className="w-5 h-5 text-purple-400" />;
    if (name.includes("back") || name.includes("database")) return <Database className="w-5 h-5 text-cyan-400" />;
    if (name.includes("ai") || name.includes("cloud") || name.includes("integration")) return <Cpu className="w-5 h-5 text-purple-400" />;
    if (name.includes("marketing") || name.includes("strateg")) return <Layers className="w-5 h-5 text-cyan-400" />;
    return <Sparkles className="w-5 h-5 text-zinc-400" />;
  };

  // Generate GitHub contribution SVG blocks
  const renderGithubGrid = () => {
    // Generate dates for the last 53 weeks (approx. 371 days)
    const blocks = [];
    const colorLevels = [
      "bg-zinc-900 border-zinc-950", // Level 0 (low/none)
      "bg-purple-950 border-purple-900/40", // Level 1
      "bg-purple-700/80 border-purple-600/30", // Level 2
      "bg-cyan-600/80 border-cyan-500/30", // Level 3
      "bg-cyan-400 border-cyan-300/40", // Level 4 (highest)
    ];

    // Seed columns of contribution nodes
    for (let c = 0; c < 52; c++) {
      const col = [];
      for (let r = 0; r < 7; r++) {
        // Random level generation favoring low commits with peaks
        let level = 0;
        const seed = Math.random();
        if (seed > 0.5 && seed <= 0.75) level = 1;
        else if (seed > 0.75 && seed <= 0.9) level = 2;
        else if (seed > 0.9 && seed <= 0.97) level = 3;
        else if (seed > 0.97) level = 4;

        col.push(
          <div
            key={`${c}-${r}`}
            className={`w-[10px] h-[10px] sm:w-[12px] sm:h-[12px] rounded-[2px] border ${colorLevels[level]} transition-colors duration-300 hover:scale-125`}
            title={`Commits: ${level * 3 + (level > 0 ? Math.floor(Math.random() * 3) : 0)}`}
          />
        );
      }
      blocks.push(
        <div key={c} className="flex flex-col gap-[3px] sm:gap-[4px]">
          {col}
        </div>
      );
    }

    return (
      <div className="flex gap-[3px] sm:gap-[4px] overflow-x-auto pb-2 scrollbar-none max-w-full">
        {blocks}
      </div>
    );
  };

  return (
    <div className="min-h-screen relative flex flex-col font-sans selection:bg-purple-500/30 selection:text-white">
      {/* Dynamic Glow Spot */}
      <div className="interactive-glow" />

      {/* Grid Overlay Background */}
      <div className="grid-bg" />
      <div className="glow-backdrop-1" />
      <div className="glow-backdrop-2" />
      <div className="glow-backdrop-3" />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 w-full glass-navbar border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-lg bg-gradient-purple-cyan flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform">
              R
            </span>
            <span className="font-sans font-bold tracking-tight text-lg text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-purple-cyan transition-all">
              {data.name}
            </span>
          </a>

          {/* Desktop Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#skills" className="hover:text-white transition-colors">Skills</a>
            <a href="#experience" className="hover:text-white transition-colors">Experience</a>
            <a href="#projects" className="hover:text-white transition-colors">Projects</a>
            <a href="#github" className="hover:text-white transition-colors">Analytics</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </nav>



          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 rounded hover:bg-white/5 text-white transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-0 w-full glass-panel border-b border-white/10 flex flex-col p-6 gap-4 md:hidden text-zinc-300 z-50 shadow-2xl"
            >
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">About</a>
              <a href="#skills" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">Skills</a>
              <a href="#experience" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">Experience</a>
              <a href="#projects" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">Projects</a>
              <a href="#github" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">Analytics</a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-white text-sm font-semibold transition-colors py-1.5">Contact</a>

            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. HERO SECTION */}
      <section id="hero" className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-20 px-6 overflow-hidden">
        {/* ThreeJS backdrop particle field */}
        <ThreeCanvas />

        <div className="max-w-5xl mx-auto text-center z-10 flex flex-col items-center">
          {/* Avatar frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-32 h-32 md:w-40 md:h-40 rounded-full p-[3px] bg-gradient-to-tr from-purple-500 via-zinc-800 to-cyan-400 mb-8 shadow-2xl shadow-purple-500/10 group"
          >
            <div className="w-full h-full rounded-full overflow-hidden border border-black bg-zinc-950 relative">
              <img
                src={data.avatarUrl}
                alt={data.name}
                className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
              />
            </div>
            {/* Soft decorative glow behind avatar */}
            <div className="absolute inset-0 rounded-full bg-gradient-purple-cyan opacity-25 filter blur-md -z-10 group-hover:opacity-40 transition-opacity" />
          </motion.div>



          {/* Name & Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-5xl sm:text-7xl font-extrabold font-sans text-white tracking-tight leading-none mb-6"
          >
            Hi, I&apos;m <span className="text-gradient-purple-cyan">{data.name}</span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="h-10 text-xl sm:text-3xl font-semibold text-zinc-300 mb-6 font-sans tracking-wide"
          >
            <span>{typedTitle}</span>
            <span className="w-1 h-6 ml-1.5 inline-block bg-cyan-400 animate-pulse" />
          </motion.div>

          {/* Subtitle / Bio summary */}
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="max-w-2xl text-sm sm:text-base text-zinc-400 leading-relaxed font-normal mb-10"
          >
            {data.bio}
          </motion.p>

          {/* Call-to-action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href="#contact"
              className="px-8 py-3.5 text-sm font-bold rounded-xl bg-gradient-purple-cyan text-white shadow-xl hover:shadow-cyan-500/20 hover:scale-[1.03] transition-all flex items-center gap-2 cursor-pointer relative group overflow-hidden"
            >
              Get in touch
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
            <a
              href="/resume.pdf"
              download="Roshan_G_Resume.pdf"
              className="px-6 py-3.5 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/10 hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              Download CV
            </a>
            <a
              href={data.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/10 hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <a
              href={data.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/10 hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Linkedin className="w-4 h-4" />
              LinkedIn
            </a>
            {data.credlyUrl && (
              <a
                href={data.credlyUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/10 hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4 text-purple-400" />
                Credly
              </a>
            )}
            <button
              onClick={handleCopyEmail}
              className="px-6 py-3.5 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/10 hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              {copiedEmail ? "Copied!" : "Copy Email"}
            </button>
          </motion.div>
        </div>


      </section>

      {/* 2. ABOUT SECTION */}
      <section id="about" className="py-24 px-6 max-w-7xl mx-auto w-full relative">
        <div className="flex flex-col gap-16">
          {/* Header */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">01 // Background</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans text-white">
              Professional Biography
            </h2>
          </div>

          {/* Bento Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Big Bio Text Card */}
            <div className="lg:col-span-8 glass-card rounded-3xl p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/5 rounded-full filter blur-3xl pointer-events-none" />
              <div className="flex flex-col gap-6">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">The developer story</h3>
                <p className="text-zinc-400 text-sm sm:text-base leading-relaxed font-normal">
                  {data.aboutText}
                </p>
              </div>
              <div className="border-t border-white/5 pt-6 mt-8 flex flex-wrap gap-6 text-sm text-zinc-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-400" />
                  <span>{data.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-purple-400" />
                  <span>{data.phone}</span>
                </div>
              </div>
            </div>

            {/* Achievements Bento Card */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between col-span-2">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Experience</span>
                <div>
                  <h4 className="text-3xl font-extrabold text-white mt-4">{data.stats.experienceYears}</h4>
                  <p className="text-[10px] text-zinc-400 font-medium">B.Tech & SaaS work</p>
                </div>
              </div>
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Commits</span>
                <div>
                  <h4 className="text-3xl font-extrabold text-purple-400 mt-4">{data.stats.commitsCount}</h4>
                  <p className="text-[10px] text-zinc-400 font-medium">This year active</p>
                </div>
              </div>
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">SaaS Builds</span>
                <div>
                  <h4 className="text-3xl font-extrabold text-white mt-4">{data.stats.projectsCount}</h4>
                  <p className="text-[10px] text-zinc-400 font-medium">Live deployments</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SKILLS SECTION */}
      <section id="skills" className="py-24 px-6 bg-zinc-950/40 relative">
        <div className="max-w-7xl mx-auto w-full flex flex-col gap-16">
          {/* Header */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">02 // Capabilities</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans text-white">
              Skill Architecture
            </h2>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.skills.map((group, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05, duration: 0.5 }}
                className="glass-card rounded-2xl p-6 relative overflow-hidden group"
              >
                {/* Micro-glow on Hover */}
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center shrink-0">
                    {getSkillIcon(group.category)}
                  </div>
                  <h3 className="font-bold font-sans text-white text-base tracking-tight">{group.category}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1.5 text-xs rounded-lg bg-zinc-900/80 text-zinc-300 border border-white/5 group-hover:border-purple-500/10 transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 & 5. EXPERIENCE & EDUCATION TIMELINES */}
      <section id="experience" className="py-24 px-6 max-w-7xl mx-auto w-full relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Work Experience */}
          <div className="lg:col-span-7 flex flex-col gap-12">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">03 // Path</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans text-white">
                Work Timeline
              </h2>
            </div>

            <div className="relative border-l border-white/10 pl-6 sm:pl-8 ml-4 flex flex-col gap-12">
              {data.experiences.map((exp, idx) => (
                <div key={idx} className="relative group">
                  {/* Timeline dot */}
                  <div className="absolute -left-[35px] sm:-left-[43px] top-1.5 w-6 h-6 rounded-full bg-zinc-950 border-2 border-purple-500 flex items-center justify-center shadow-lg">
                    <Briefcase className="w-3 h-3 text-purple-400" />
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap justify-between items-baseline gap-2">
                      <h3 className="text-lg font-bold text-white tracking-tight">{exp.role}</h3>
                      <span className="px-2.5 py-1 text-[10px] font-bold rounded bg-zinc-900 border border-white/5 text-zinc-400">
                        {exp.duration}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-cyan-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      {exp.company}
                    </span>
                    <ul className="mt-2 flex flex-col gap-2.5 text-zinc-400 text-xs sm:text-sm leading-relaxed">
                      {exp.achievements.map((ach, aIdx) => (
                        <li key={aIdx} className="flex gap-2.5">
                          <span className="text-purple-400 shrink-0 select-none">•</span>
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Certs */}
          <div className="lg:col-span-5 flex flex-col gap-16">
            <div className="flex flex-col gap-12">
              <div className="flex flex-col gap-4">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">04 // Learning</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans text-white">
                  Education & Certs
                </h2>
              </div>

              <div className="flex flex-col gap-6">
                {data.education.map((edu, idx) => (
                  <div key={idx} className="glass-card rounded-2xl p-6 flex flex-col gap-4 border border-white/5 relative group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full filter blur-xl pointer-events-none" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center shrink-0 text-cyan-400">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white tracking-tight">{edu.degree}</h3>
                        <p className="text-xs text-zinc-500 mt-0.5">{edu.institution}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {edu.duration}
                      </span>
                    </div>
                    <div className="border-t border-white/5 pt-4 text-xs text-zinc-400 leading-relaxed flex flex-col gap-1.5">
                      {edu.details.map((detail, dIdx) => (
                        <p key={dIdx}>{detail}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications Grid */}
            <div id="certifications" className="flex flex-col gap-6">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Credential Verification</span>
              <div className="flex flex-col gap-4">
                {data.certifications.map((cert, idx) => (
                  <div key={idx} className="glass-card rounded-xl p-5 border border-white/5 flex items-center justify-between group">
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center shrink-0 text-purple-400">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white leading-snug">{cert.name}</h4>
                        <p className="text-[10px] text-zinc-500 mt-0.5">{cert.issuer} • {cert.date}</p>
                      </div>
                    </div>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-full hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        title="Verify Credential"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
              {data.credlyUrl && (
                <a
                  href={data.credlyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 py-3 px-4 text-xs font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:border-purple-500/20 text-zinc-400 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  View All Credentials on Credly
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURED PROJECTS SECTION */}
      <section id="projects" className="py-24 px-6 bg-zinc-950/40 relative">
        <div className="max-w-7xl mx-auto w-full flex flex-col gap-16">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">05 // Implementations</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans text-white">
                Featured Engineering
              </h2>
            </div>
            
            {/* Category Filter */}
            <div className="flex gap-2 text-xs font-semibold overflow-x-auto pb-1 scrollbar-none">
              {["all", "AI SaaS", "AI Tool", "Other"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className={`px-4 py-2 rounded-full border transition-all cursor-pointer capitalize shrink-0 ${
                    activeTab === cat
                      ? "bg-gradient-purple-cyan border-transparent text-white shadow-md shadow-purple-500/10"
                      : "border-white/5 bg-zinc-900 text-zinc-400 hover:text-white"
                  }`}
                >
                  {cat === "all" ? "Show All" : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.projects
              .filter((p) => activeTab === "all" || p.category === activeTab || (activeTab === "Other" && p.category !== "AI SaaS" && p.category !== "AI Tool"))
              .map((project, idx) => (
                <motion.div
                  key={idx}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  onClick={() => {
                    if (project.liveUrl) {
                      window.open(project.liveUrl, "_blank");
                    } else {
                      window.open(project.githubUrl, "_blank");
                    }
                  }}
                  className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between border border-white/5 relative group overflow-hidden cursor-pointer hover:border-purple-500/20 active:scale-[0.99] transition-all duration-300"
                >
                  {/* Neon border glow effect on hover */}
                  <div className="absolute inset-0 border border-transparent group-hover:border-purple-500/30 rounded-3xl pointer-events-none transition-colors duration-500" />
                  
                  <div>
                    {/* Project Header */}
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-wrap gap-2 max-w-[80%]">
                        {project.category && (
                          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 tracking-wide uppercase">
                            {project.category}
                          </span>
                        )}
                        {project.stars !== undefined && (
                          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-yellow-500/5 text-yellow-500 border border-yellow-500/10 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-500" />
                            {project.stars}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-full hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Github className="w-4 h-4" />
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-full hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    <h3 className="text-xl font-bold font-sans text-white tracking-tight mb-3 group-hover:text-cyan-400 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-6 font-normal">
                      {project.description}
                    </p>
                    {project.longDescription && (
                      <p className="text-zinc-500 text-[11px] leading-relaxed mb-6 italic">
                        {project.longDescription}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-white/5 pt-5 mt-auto flex flex-wrap gap-1.5">
                    {project.techStack.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-1 text-[10px] font-semibold rounded bg-zinc-900 border border-white/5 text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
      </section>

      {/* 7. GITHUB ANALYTICS DASHBOARD */}
      <section id="github" className="py-24 px-6 max-w-7xl mx-auto w-full relative">
        <div className="flex flex-col gap-16">
          {/* Header */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">06 // Analytics</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans text-white">
              GitHub Engine Metrics
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Heatmap graph */}
            <div className="lg:col-span-8 glass-card rounded-3xl p-6 sm:p-8 flex flex-col gap-6 relative overflow-hidden">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <Github className="w-5 h-5 text-purple-400" />
                  Commit Activity Heatmap
                </h3>
                <span className="text-[10px] text-zinc-500 font-mono">Last 365 Days</span>
              </div>

              {renderGithubGrid()}

              <div className="flex justify-between items-center text-[10px] text-zinc-500 font-medium mt-2">
                <span>Learn more at <a href={data.githubUrl} className="text-purple-400 hover:underline">github.com/{data.githubUrl.split("/").pop()}</a></span>
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  <div className="w-2.5 h-2.5 rounded-[1px] bg-zinc-900" />
                  <div className="w-2.5 h-2.5 rounded-[1px] bg-purple-950" />
                  <div className="w-2.5 h-2.5 rounded-[1px] bg-purple-700" />
                  <div className="w-2.5 h-2.5 rounded-[1px] bg-cyan-600" />
                  <div className="w-2.5 h-2.5 rounded-[1px] bg-cyan-400" />
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* Language percentages */}
            <div className="lg:col-span-4 glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <h3 className="text-base font-bold text-white tracking-tight mb-6">Language Statistics</h3>
              <div className="flex flex-col gap-5">
                {[
                  { name: "TypeScript", percentage: 55, color: "bg-purple-500" },
                  { name: "React / JavaScript", percentage: 30, color: "bg-cyan-500" },
                  { name: "Python", percentage: 10, color: "bg-indigo-500" },
                  { name: "C++ & Java", percentage: 5, color: "bg-zinc-600" }
                ].map((lang, lIdx) => (
                  <div key={lIdx} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs font-semibold text-zinc-300">
                      <span>{lang.name}</span>
                      <span>{lang.percentage}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
                      <div className={`h-full ${lang.color}`} style={{ width: `${lang.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. ACHIEVEMENTS COUNTERS */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {data.achievements.map((ach, idx) => (
            <Counter key={idx} value={ach.value} description={ach.description} />
          ))}
        </div>
      </section>

      {/* 10. TESTIMONIALS SLIDER SECTION */}
      {data.testimonials && data.testimonials.length > 0 && (
        <section id="testimonials" className="py-24 px-6 bg-zinc-950/40 relative">
          <div className="max-w-4xl mx-auto w-full flex flex-col gap-12 items-center text-center">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">07 // Recommendations</span>
            <div className="w-full relative overflow-hidden h-[300px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {data.testimonials.map((test, idx) => {
                  if (idx !== activeTestimonial) return null;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.5 }}
                      className="flex flex-col items-center gap-6"
                    >
                      <MessageSquare className="w-8 h-8 text-cyan-400 shrink-0" />
                      <blockquote className="text-lg sm:text-2xl font-medium font-sans text-white leading-relaxed max-w-3xl italic">
                        &ldquo;{test.text}&rdquo;
                      </blockquote>
                      <div className="flex flex-col items-center mt-4">
                        <span className="font-bold text-white text-base tracking-tight">{test.name}</span>
                        <span className="text-xs text-zinc-500 mt-1">{test.role} • {test.company}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            
            {/* Slider Dots */}
            <div className="flex gap-2">
              {data.testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                    activeTestimonial === idx ? "bg-cyan-400" : "bg-zinc-800 hover:bg-zinc-700"
                  }`}
                  aria-label={`Testimonial slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 11. CONTACT SECTION */}
      <section id="contact" className="py-24 px-6 max-w-7xl mx-auto w-full relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Info Card */}
          <div className="lg:col-span-5 flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">08 // Connection</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans text-white">
                Initiate Projects
              </h2>
            </div>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed font-normal">
              Interested in collaborating or discussing cloud, database, or LLM integrations? Send a query and let&apos;s build production-grade architectures.
            </p>

            <div className="flex flex-col gap-4">
              <div className="glass-card rounded-xl p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-purple-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase block">Direct Email</span>
                  <a href={`mailto:${data.email}`} className="text-sm font-semibold hover:text-purple-400 transition-colors">
                    {data.email}
                  </a>
                </div>
              </div>

              <div className="glass-card rounded-xl p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-cyan-400 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase block">Mobile Phone</span>
                  <a href={`tel:${data.phone}`} className="text-sm font-semibold hover:text-cyan-400 transition-colors">
                    {data.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full filter blur-xl pointer-events-none" />
            
            <AnimatePresence mode="wait">
              {formSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full flex flex-col items-center justify-center text-center py-10 gap-4"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold">Query Dispatched</h3>
                  <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
                    Thank you! Your message has been generated and processed. Roshan will connect with you via email shortly.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleFormSubmit} className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-zinc-300">Name</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="e.g. Jane Doe"
                        className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold text-zinc-300">Email Address</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="e.g. jane@domain.com"
                        className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500 text-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-300">Message</label>
                    <textarea
                      required
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Write details of your project or job proposal here..."
                      className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 text-white"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3 text-xs font-semibold rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-center">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 text-sm font-bold rounded-xl bg-gradient-purple-cyan text-white shadow-lg hover:scale-[1.01] transition-transform flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Dispatch Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 12. MINIMAL FOOTER */}
      <footer className="mt-auto py-8 px-6 border-t border-white/5 bg-black/60 text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-tight">{data.name}</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-medium tracking-wide uppercase">
            <a href="#about" className="hover:text-white transition-colors">Background</a>
            <a href="#skills" className="hover:text-white transition-colors">Capabilities</a>
            <a href="#projects" className="hover:text-white transition-colors">Engineering</a>
            <button onClick={onOpenBuilder} className="text-cyan-400 hover:text-white transition-all cursor-pointer">AI Builder</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
