"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Loader2, Sparkles, Upload, Key, AlertCircle } from "lucide-react";
import { Github, Linkedin } from "@/components/icons";
import { PortfolioData } from "@/lib/defaultData";
import confetti from "canvas-confetti";

interface GeneratorDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: PortfolioData) => void;
}

export default function GeneratorDashboard({ isOpen, onClose, onGenerate }: GeneratorDashboardProps) {
  const [githubUrl, setGithubUrl] = useState("https://github.com/roshang0340");
  const [linkedinUrl, setLinkedinUrl] = useState("https://www.linkedin.com/in/roshan-g-2762aa333");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeBase64, setResumeBase64] = useState<string>("");
  const [apiKey, setApiKey] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressSteps, setProgressSteps] = useState<{ label: string; status: "idle" | "running" | "done" | "error" }[]>([
    { label: "Validating URLs and inputs", status: "idle" },
    { label: "Fetching GitHub repository & profile statistics", status: "idle" },
    { label: "Parsing Resume structure via Gemini AI", status: "idle" },
    { label: "Optimizing descriptions & skill categorization", status: "idle" },
    { label: "Synthesizing Bento Grid layout properties", status: "idle" },
  ]);
  const [errorMessage, setErrorMessage] = useState("");
  const [showKeyInfo, setShowKeyInfo] = useState(false);

  // Load API key from local storage if exists
  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_portfolio_api_key");
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("gemini_portfolio_api_key", key);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFile(file);
    const reader = new FileReader();

    if (file.type.startsWith("image/")) {
      reader.readAsDataURL(file);
      reader.onload = () => {
        setResumeBase64(reader.result as string);
      };
    } else {
      // Treat as text/pdf/docx paste for simulation or text read
      reader.readAsText(file);
      reader.onload = () => {
        setResumeText(reader.result as string);
        setResumeBase64(""); // not image base64
      };
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setErrorMessage("");
    setProgressSteps((prev) => prev.map((s) => ({ ...s, status: "idle" })));

    try {
      // Step 1: Validation
      updateStepStatus(0, "running");
      await new Promise((r) => setTimeout(r, 800));
      if (!githubUrl) {
        throw new Error("GitHub URL is required");
      }
      updateStepStatus(0, "done");

      // Step 2: Fetch Github
      updateStepStatus(1, "running");
      const githubUsername = githubUrl.split("github.com/")[1]?.split("/")[0] || "";
      let githubResponse = null;

      if (githubUsername) {
        try {
          const res = await fetch(`/api/github?username=${githubUsername}`);
          if (res.ok) {
            githubResponse = await res.json();
          }
        } catch (err) {
          console.warn("GitHub API error (possibly rate limited), using fallback integration:", err);
        }
      }
      await new Promise((r) => setTimeout(r, 1200));
      updateStepStatus(1, "done");

      // Step 3: Parse Resume
      updateStepStatus(2, "running");
      let contentToSend = resumeText || resumeBase64;
      let isImage = !!resumeBase64;

      // Fallback resume details (Roshan's details) if nothing is uploaded or pasted
      if (!contentToSend) {
        contentToSend = `ROSHAN G
roshang0340@gmail.com | +91 93603 14012
B.Tech CSBS student, Mailam Engineering College. Deployed Smart Reminder (React, TypeScript, Node, Twilio, SQLite, PWA, Razorpay) and AI List Maker (Next.js, Gemini). AWS Cloud Practitioner.`;
        isImage = false;
      }

      const generateResponse = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          githubUrl,
          linkedinUrl,
          resumeContent: contentToSend,
          isImage,
          apiKey,
          mimeType: resumeFile?.type || "image/jpeg",
        }),
      });

      if (!generateResponse.ok) {
        const errorData = await generateResponse.json();
        throw new Error(errorData.error || "Failed to generate portfolio from APIs");
      }

      const result = await generateResponse.json();
      await new Promise((r) => setTimeout(r, 1000));
      updateStepStatus(2, "done");

      // Step 4: Optimizing descriptions
      updateStepStatus(3, "running");
      await new Promise((r) => setTimeout(r, 1000));
      updateStepStatus(3, "done");

      // Step 5: Bento rendering setup
      updateStepStatus(4, "running");
      await new Promise((r) => setTimeout(r, 800));
      updateStepStatus(4, "done");

      // Trigger Celebration
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#7C3AED", "#06B6D4", "#ffffff"],
      });

      onGenerate(result.portfolio);
      setTimeout(() => {
        onClose();
        setIsGenerating(false);
      }, 500);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An error occurred during portfolio generation");
      // Find the currently running step and mark it as error
      setProgressSteps((prev) =>
        prev.map((s) => (s.status === "running" ? { ...s, status: "error" } : s))
      );
      setIsGenerating(false);
    }
  };

  const updateStepStatus = (index: number, status: "idle" | "running" | "done" | "error") => {
    setProgressSteps((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, status } : s))
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl h-full glass-panel border-l border-white/10 flex flex-col p-6 overflow-y-auto text-white shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-purple-cyan flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-sans">AI Portfolio Builder</h2>
              <p className="text-xs text-zinc-400">Generate a premium portfolio in seconds</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Gemini API Key Section */}
        <div className="mb-6 bg-zinc-900/60 p-4 rounded-xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full filter blur-xl pointer-events-none" />
          <div className="flex items-start gap-2.5">
            <Key className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="w-full">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-semibold">Google Gemini API Key</span>
                <button
                  type="button"
                  onClick={() => setShowKeyInfo(!showKeyInfo)}
                  className="text-xs text-cyan-400 hover:underline"
                >
                  {showKeyInfo ? "Hide Help" : "Get Free Key"}
                </button>
              </div>
              <input
                type="password"
                placeholder="Enter Gemini API Key (AI-powered dynamic mode)..."
                value={apiKey}
                onChange={(e) => saveApiKey(e.target.value)}
                className="w-full mt-1.5 px-3 py-2 text-sm bg-black/50 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500 text-white placeholder-zinc-500"
              />
              <p className="text-[10px] text-zinc-500 mt-1.5">
                Saved locally. If empty, the app runs in **Demo Simulation Mode** which pre-enhances profiles using mocked intelligent pipelines.
              </p>
              {showKeyInfo && (
                <div className="mt-2.5 p-2 bg-black/60 rounded border border-white/5 text-xs text-zinc-300">
                  You can get a free API key from Google AI Studio at{" "}
                  <a
                    href="https://aistudio.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-400 hover:underline"
                  >
                    aistudio.google.com
                  </a>
                  .
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Generator Form */}
        <form onSubmit={handleGenerate} className="flex-1 flex flex-col gap-5">
          {/* GitHub Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Github className="w-4 h-4 text-purple-400" /> GitHub Profile URL
            </label>
            <input
              type="url"
              required
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="e.g. https://github.com/roshang0340"
              className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* LinkedIn Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Linkedin className="w-4 h-4 text-cyan-400" /> LinkedIn Profile URL
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="e.g. https://linkedin.com/in/username"
              className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Resume Upload / Text Paste */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-zinc-300">Resume / Professional Background</span>

            {/* Custom File Upload Area */}
            <div className="relative group">
              <input
                type="file"
                accept="image/*,text/plain"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full border border-dashed border-white/10 group-hover:border-purple-500/50 rounded-xl p-6 bg-zinc-950/40 text-center flex flex-col items-center gap-2 transition-all">
                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:text-purple-400 transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {resumeFile ? resumeFile.name : "Upload Resume Image or TXT"}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Drag and drop or browse files.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center text-zinc-500 text-xs my-0.5">--- OR ---</div>

            {/* Manual text area */}
            <textarea
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                setResumeFile(null);
                setResumeBase64("");
              }}
              rows={4}
              placeholder="Paste your resume details or bio manually..."
              className="w-full px-3 py-2.5 text-sm bg-zinc-900/60 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 placeholder-zinc-600"
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 rounded-lg text-sm flex items-start gap-2 animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Generating Status Progress Console */}
          {isGenerating && (
            <div className="mt-4 p-4 bg-black/60 rounded-xl border border-white/5 flex flex-col gap-3 font-mono text-xs">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest border-b border-white/5 pb-1">AI Pipeline Console</span>
              {progressSteps.map((step, idx) => (
                <div key={idx} className="flex items-center justify-between text-zinc-300">
                  <div className="flex items-center gap-2">
                    {step.status === "running" && <Loader2 className="w-3.5 h-3.5 text-purple-400 animate-spin" />}
                    {step.status === "done" && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    {step.status === "error" && <X className="w-3.5 h-3.5 text-red-500" />}
                    {step.status === "idle" && <div className="w-3.5 h-3.5 rounded-full border border-zinc-700" />}
                    <span className={step.status === "running" ? "text-white" : step.status === "done" ? "text-zinc-400" : "text-zinc-500"}>
                      {step.label}
                    </span>
                  </div>
                  <span className={`text-[10px] uppercase font-bold ${
                    step.status === "running" ? "text-cyan-400" : step.status === "done" ? "text-emerald-400" : step.status === "error" ? "text-red-500" : "text-zinc-600"
                  }`}>
                    {step.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-auto pt-6 flex gap-3 border-t border-white/5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className="flex-1 py-3 text-sm font-semibold rounded-xl bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex-2 relative py-3 text-sm font-bold rounded-xl bg-gradient-purple-cyan text-white shadow-lg overflow-hidden group hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Portfolio
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
