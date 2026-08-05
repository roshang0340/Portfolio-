"use client";

import React, { useState, useEffect } from "react";
import { defaultPortfolioData, PortfolioData } from "@/lib/defaultData";
import PortfolioView from "@/components/PortfolioView";
import GeneratorDashboard from "@/components/GeneratorDashboard";
import BlackholeSplash from "@/components/BlackholeSplash";
import { AnimatePresence, motion } from "framer-motion";

export default function Home() {
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(defaultPortfolioData);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Mouse coordinate tracker for background interactive neon glow
  useEffect(() => {
    const updateMouseCoords = (e: MouseEvent) => {
      document.documentElement.style.setProperty("--mouse-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${e.clientY}px`);
    };

    window.addEventListener("mousemove", updateMouseCoords);
    return () => {
      window.removeEventListener("mousemove", updateMouseCoords);
    };
  }, []);

  const handleGeneratePortfolio = (newData: PortfolioData) => {
    setPortfolioData(newData);
  };

  return (
    <main className="min-h-screen relative bg-[#09090B] text-zinc-100 overflow-hidden">
      {/* Blackhole Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <BlackholeSplash onComplete={() => setShowSplash(false)} />
        )}
      </AnimatePresence>

      {/* Main Content (Ejected from the Blackhole) */}
      <AnimatePresence>
        {!showSplash && (
          <motion.div
            initial={{ scale: 0.95, y: 120, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 70,
              damping: 18,
              mass: 1,
              duration: 1.0
            }}
            style={{ transformOrigin: "center bottom" }}
            className="min-h-screen w-full relative"
          >
            {/* Portfolio Viewer */}
            <PortfolioView
              data={portfolioData}
              onOpenBuilder={() => setIsBuilderOpen(true)}
            />

            {/* Interactive AI Builder Dashboard Panel */}
            <GeneratorDashboard
              isOpen={isBuilderOpen}
              onClose={() => setIsBuilderOpen(false)}
              onGenerate={handleGeneratePortfolio}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
