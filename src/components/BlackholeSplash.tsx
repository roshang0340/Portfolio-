"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface BlackholeSplashProps {
  onComplete: () => void;
}

export default function BlackholeSplash({ onComplete }: BlackholeSplashProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bhImgRef = useRef<HTMLImageElement | null>(null);
  const wormholeImgRef = useRef<HTMLImageElement | null>(null);
  const [isEntering, setIsEntering] = useState(false);

  // Preload both image assets on mount
  useEffect(() => {
    const bhImg = new Image();
    bhImg.src = "/images/blackhole.png";
    bhImg.onload = () => { bhImgRef.current = bhImg; };

    const wImg = new Image();
    wImg.src = "/images/wormhole.png";
    wImg.onload = () => { wormholeImgRef.current = wImg; };
  }, []);

  // Auto-transition: 2.5s black hole view -> 1.8s warp tunnel -> complete
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsEntering(true);
      setTimeout(() => {
        onComplete();
      }, 1800);
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  // Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);
    let frameCount = 0;

    let collapseProgress = 0;

    // Warp particle structure for wormhole tunnel
    class WarpParticle {
      angle: number = 0;
      baseRadius: number = 0;
      z: number = 0;
      prevZ: number = 0;
      speed: number = 0;
      size: number = 0;
      color: string = "";

      constructor() { this.reset(true); }

      reset(init = false) {
        this.angle = Math.random() * Math.PI * 2;
        this.baseRadius = Math.random() * 160 + 60;
        this.z = init ? Math.random() * 1000 : 1000;
        this.prevZ = this.z;
        this.speed = Math.random() * 8 + 16;
        this.size = Math.random() * 1.8 + 0.6;
        const c = Math.random();
        if (c < 0.45) this.color = "59, 130, 246";
        else if (c < 0.8) this.color = "139, 92, 246";
        else this.color = "234, 88, 12";
      }

      update() {
        this.prevZ = this.z;
        this.z -= this.speed;
        this.speed += 0.22;
        if (this.z <= 0) this.reset(false);
      }
    }

    const warpParticles: WarpParticle[] = [];
    for (let i = 0; i < 160; i++) warpParticles.push(new WarpParticle());

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    const animate = () => {
      frameCount++;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(2, 2, 5, 0.3)";
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      let bhOpacity = 1.0;
      let tunnelOpacity = 0.0;
      let bhScale = 1.0;

      if (isEntering) {
        collapseProgress = Math.min(1.0, collapseProgress + 0.01);
        const t = collapseProgress;
        // Black hole zooms in and fades out
        bhScale = 1.0 + t * 3.5;
        bhOpacity = Math.max(0, 1 - t * 2.2);
        tunnelOpacity = Math.min(1, t * 1.6);
      }

      // STAGE 1: Render the exact black hole image
      if (bhOpacity > 0 && bhImgRef.current) {
        const img = bhImgRef.current;

        // Breathing pulse scale during idle phase
        const breathe = isEntering ? 0 : 0.025 * Math.sin(frameCount * 0.015);
        const finalScale = (1.0 + breathe) * bhScale;

        // Slow rotation to bring it to life
        const rotation = frameCount * 0.0015;

        // Fit the image to cover the canvas (maintain aspect, fill)
        const imgAspect = img.width / img.height;
        const canvasAspect = width / height;
        let drawW, drawH;
        if (imgAspect > canvasAspect) {
          drawH = height * finalScale;
          drawW = drawH * imgAspect;
        } else {
          drawW = width * finalScale;
          drawH = drawW / imgAspect;
        }

        ctx.save();
        ctx.globalAlpha = bhOpacity;
        ctx.translate(centerX, centerY);
        ctx.rotate(rotation);
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }

      // STAGE 2: Wormhole tunnel (cross-fading in)
      if (tunnelOpacity > 0) {
        ctx.globalAlpha = tunnelOpacity;

        // Background glow for tunnel atmosphere
        const tg = ctx.createRadialGradient(centerX, centerY, 50, centerX, centerY, width * 0.6);
        tg.addColorStop(0, "rgba(59, 130, 246, 0.04)");
        tg.addColorStop(0.5, "rgba(139, 92, 246, 0.05)");
        tg.addColorStop(1, "rgba(234, 88, 12, 0.02)");
        ctx.fillStyle = tg;
        ctx.fillRect(0, 0, width, height);

        // Wormhole image zooming layers
        if (wormholeImgRef.current) {
          const img = wormholeImgRef.current;
          const t = collapseProgress;

          for (let i = 0; i < 3; i++) {
            const layerProgress = (t + i * 0.33) % 1.0;
            const layerScale = Math.pow(layerProgress, 2) * 3.5 + 0.05;
            let opacity = 1.0;
            if (layerProgress < 0.2) opacity = layerProgress / 0.2;
            else if (layerProgress > 0.7) opacity = (1.0 - layerProgress) / 0.3;

            ctx.save();
            ctx.globalAlpha = opacity * tunnelOpacity * 0.88;
            ctx.translate(centerX, centerY);
            ctx.rotate(layerProgress * Math.PI * 0.7 + frameCount * 0.006);
            const drawW = width * 1.35 * layerScale;
            const drawH = drawW * (img.height / img.width);
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
          }
          ctx.globalAlpha = tunnelOpacity;
        }

        // Glowing 3D star streaks on top
        warpParticles.forEach((wp) => {
          wp.update();
          const scaleFactor = 380;
          const twist = wp.angle + wp.z * 0.0018 + frameCount * 0.015;
          const prevTwist = wp.angle + wp.prevZ * 0.0018 + (frameCount - 1) * 0.015;
          const sx = centerX + (wp.baseRadius * Math.cos(twist) * scaleFactor) / (wp.z + 1);
          const sy = centerY + (wp.baseRadius * Math.sin(twist) * scaleFactor) / (wp.z + 1);
          const px = centerX + (wp.baseRadius * Math.cos(prevTwist) * scaleFactor) / (wp.prevZ + 1);
          const py = centerY + (wp.baseRadius * Math.sin(prevTwist) * scaleFactor) / (wp.prevZ + 1);
          const op = Math.min(1, (1000 - wp.z) / 200) * Math.min(1, wp.z / 100);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.lineWidth = wp.size * (450 / (wp.z + 120));
          ctx.strokeStyle = `rgba(${wp.color}, ${op})`;
          ctx.lineCap = "round";
          ctx.stroke();
        });

        ctx.globalAlpha = 1.0;
      }

      // STAGE 3: Final white flash
      if (isEntering && collapseProgress > 0.75) {
        const factor = (collapseProgress - 0.75) / 0.25;
        ctx.save();
        ctx.fillStyle = `rgba(242, 245, 255, ${factor * 0.96})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isEntering]);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
      className="fixed inset-0 z-50 bg-[#020205] overflow-hidden flex items-center justify-center select-none"
    >
      <div className="absolute inset-0 pointer-events-none bg-black" />

      {/* Sleek Welcome header */}
      <motion.h2
        initial={{ opacity: 0, y: 15 }}
        animate={isEntering ? { opacity: 0, y: -15 } : { opacity: 0.75, y: 0 }}
        transition={{ duration: 1.2, delay: 0.2 }}
        className="absolute top-[12%] text-2xl sm:text-4xl font-extralight tracking-[0.55em] text-zinc-300 font-sans uppercase text-center z-20 pointer-events-none"
        style={{ textShadow: "0 0 35px rgba(236, 72, 153, 0.4), 0 0 15px rgba(139, 92, 246, 0.3)" }}
      >
        Welcome
      </motion.h2>

      {/* 3D Cosmic Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full pointer-events-none z-10"
      />
    </motion.div>
  );
}
