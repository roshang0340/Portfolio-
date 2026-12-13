"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { detectSplashCapabilities } from "./splash/deviceCapabilities";
import {
  blackholeFragmentShader,
  blackholeVertexShader,
  createBlackHoleUniforms,
} from "./splash/shaders/blackholeShader";
import {
  createWormholeCurve,
  createWormholeUniforms,
  wormholeFragmentShader,
  wormholeVertexShader,
} from "./splash/shaders/wormholeShader";
import { CinematicPostShader } from "./splash/shaders/postProcessingShader";
import {
  createDeepSpaceDust,
  createOrbitalAccretionParticles,
  createWormholeStreaks,
} from "./splash/particles";

const TOTAL_DURATION = 7.0;

interface CinematicSplashProps {
  onFinish: () => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CinematicSplash({ onFinish }: CinematicSplashProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const lightVeilRef = useRef<HTMLDivElement | null>(null);
  const finishedRef = useRef(false);
  const exitingRef = useRef(false);

  const [isExiting, setIsExiting] = useState(false);
  const [showFinalTitle, setShowFinalTitle] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const completeSequence = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    delete document.documentElement.dataset.introPending;
    onFinish();
  }, [onFinish]);

  const triggerExit = useCallback(
    (delayMs = 420) => {
      if (exitingRef.current || finishedRef.current) return;
      exitingRef.current = true;
      setIsExiting(true);
      window.setTimeout(() => {
        completeSequence();
      }, delayMs);
    },
    [completeSequence]
  );

  // Keyboard Escape shortcut to skip intro cleanly
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        triggerExit(300);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerExit]);

  useEffect(() => {
    delete document.documentElement.dataset.introPending;

    const caps = detectSplashCapabilities();
    if (caps.reducedMotion) {
      completeSequence();
      return;
    }

    const container = mountRef.current;
    if (!container || caps.tier === "fallback") {
      const revealTimer = window.setTimeout(() => {
        setFallbackMode(true);
        setShowFinalTitle(true);
      }, 40);
      const exitTimer = window.setTimeout(() => {
        triggerExit(420);
      }, 1500);
      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(exitTimer);
      };
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let composer: EffectComposer | null = null;
    let renderTarget: THREE.WebGLRenderTarget | null = null;
    let renderPass: RenderPass | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let postPass: ShaderPass | null = null;
    let outputPass: OutputPass | null = null;
    let rafId = 0;
    let disposed = false;

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020306");

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 450);
    camera.position.set(-1.4, 1.85, 29.0);

    let orbitalParticles: ReturnType<typeof createOrbitalAccretionParticles> | null =
      null;
    let deepSpaceDust: ReturnType<typeof createDeepSpaceDust> | null = null;
    let wormholeStreaks: ReturnType<typeof createWormholeStreaks> | null = null;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) {
        triggerExit(220);
      }
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
      container.appendChild(renderer.domElement);

      let activePixelRatio = Math.min(
        window.devicePixelRatio || 1,
        caps.maxPixelRatio
      );
      renderer.setPixelRatio(activePixelRatio);

      // 1. Raymarched Schwarzschild Black Hole & Lensed Celestial Sky
      const bhUniforms = createBlackHoleUniforms(caps.raymarchSteps);
      const bhGeo = new THREE.PlaneGeometry(2, 2);
      const bhMat = new THREE.ShaderMaterial({
        uniforms: bhUniforms,
        vertexShader: blackholeVertexShader,
        fragmentShader: blackholeFragmentShader,
        depthTest: false,
        depthWrite: false,
      });
      disposableGeometries.push(bhGeo);
      disposableMaterials.push(bhMat);

      const bhMesh = new THREE.Mesh(bhGeo, bhMat);
      bhMesh.frustumCulled = false;
      bhMesh.renderOrder = -10;
      scene.add(bhMesh);

      // 2. 3D Keplerian Orbital Accretion Wisps & Deep Space Parallax Dust
      orbitalParticles = createOrbitalAccretionParticles(caps.diskParticleCount);
      orbitalParticles.material.uniforms.uPixelRatio.value = activePixelRatio;
      orbitalParticles.points.renderOrder = 1;
      scene.add(orbitalParticles.points);

      deepSpaceDust = createDeepSpaceDust(caps.starParticleCount);
      deepSpaceDust.material.uniforms.uPixelRatio.value = activePixelRatio;
      deepSpaceDust.points.renderOrder = 0;
      scene.add(deepSpaceDust.points);

      // 3. Curved 3D Wormhole Tunnel Geometry & Spline-Following Light Streaks
      const wormholeCurve = createWormholeCurve();
      const wormholeGeo = new THREE.TubeGeometry(
        wormholeCurve,
        caps.wormholeTubularSegments,
        7.8,
        caps.wormholeRadialSegments,
        false
      );
      const wormholeUniforms = createWormholeUniforms();
      const wormholeMat = new THREE.ShaderMaterial({
        uniforms: wormholeUniforms,
        vertexShader: wormholeVertexShader,
        fragmentShader: wormholeFragmentShader,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      });
      disposableGeometries.push(wormholeGeo);
      disposableMaterials.push(wormholeMat);

      const wormholeMesh = new THREE.Mesh(wormholeGeo, wormholeMat);
      wormholeMesh.visible = false;
      wormholeMesh.renderOrder = 2;
      scene.add(wormholeMesh);

      wormholeStreaks = createWormholeStreaks(
        wormholeCurve,
        caps.wormholeParticleCount
      );
      wormholeStreaks.mesh.visible = false;
      wormholeStreaks.mesh.renderOrder = 3;
      scene.add(wormholeStreaks.mesh);

      // 4. HDR Post-Processing Pipeline (Capable Desktop Tier)
      const initialW = Math.max(
        Math.floor(container.clientWidth * caps.raymarchScale),
        1
      );
      const initialH = Math.max(
        Math.floor(container.clientHeight * caps.raymarchScale),
        1
      );

      if (caps.usePostProcessing) {
        renderTarget = new THREE.WebGLRenderTarget(initialW, initialH, {
          type: THREE.HalfFloatType,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        });
        composer = new EffectComposer(renderer, renderTarget);
        composer.setPixelRatio(activePixelRatio);

        renderPass = new RenderPass(scene, camera);
        composer.addPass(renderPass);

        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(initialW, initialH),
          0.52,
          0.62,
          0.74
        );
        composer.addPass(bloomPass);

        postPass = new ShaderPass(CinematicPostShader);
        composer.addPass(postPass);

        outputPass = new OutputPass();
        composer.addPass(outputPass);
      }

      const handleResize = () => {
        if (!renderer || !container) return;
        const rawW = Math.max(container.clientWidth, 1);
        const rawH = Math.max(container.clientHeight, 1);
        const scaledW = Math.max(Math.floor(rawW * caps.raymarchScale), 1);
        const scaledH = Math.max(Math.floor(rawH * caps.raymarchScale), 1);

        camera.aspect = rawW / rawH;
        camera.updateProjectionMatrix();

        renderer.setSize(scaledW, scaledH, false);

        if (composer) {
          composer.setSize(scaledW, scaledH);
        }
        if (bloomPass) {
          bloomPass.resolution.set(scaledW, scaledH);
        }
      };

      handleResize();
      window.addEventListener("resize", handleResize);

      // Reusable camera & spline math scratch vectors
      const lookTarget = new THREE.Vector3();
      const camForward = new THREE.Vector3();
      const camRight = new THREE.Vector3();
      const camUp = new THREE.Vector3();
      const camPosStart = new THREE.Vector3(-1.4, 1.85, 29.0);
      const camPosEncounter = new THREE.Vector3(-0.35, 1.48, 20.6);
      const camPosOrbit = new THREE.Vector3(0.42, 1.05, 9.4);
      const camPosHorizon = new THREE.Vector3(0.06, 0.24, 2.28);
      const curvePoint = new THREE.Vector3();
      const curveAhead = new THREE.Vector3();

      let startWallMs: number | null = null;
      let prevTimeMs: number | null = null;
      let elapsed = 0;
      let slowFrameStreak = 0;
      let qualityDowngraded = false;
      let titleTriggered = false;

      const animate = (nowMs: number) => {
        if (disposed || !renderer) return;

        if (startWallMs === null) {
          startWallMs = nowMs;
          prevTimeMs = nowMs;
        }

        const rawDt = Math.max((nowMs - (prevTimeMs ?? nowMs)) / 1000, 0.001);
        prevTimeMs = nowMs;
        // Clamp delta so initial shader compile never skips Stage 1 or Stage 2
        const dt = Math.min(rawDt, 0.05);
        elapsed += dt;

        const wallElapsed = (nowMs - startWallMs) / 1000;
        const progress = clamp01(elapsed / TOTAL_DURATION);

        // Adaptive FPS Governor: smoothly lighten load if desktop GPU struggles
        if (!qualityDowngraded && elapsed > 0.35 && elapsed < 3.8) {
          if (rawDt > 0.026) {
            slowFrameStreak++;
            if (slowFrameStreak >= 8) {
              qualityDowngraded = true;
              bhUniforms.uSteps.value = Math.min(
                Number(bhUniforms.uSteps.value),
                36
              );
              activePixelRatio = 1.0;
              renderer.setPixelRatio(1.0);
              composer?.setPixelRatio(1.0);
              orbitalParticles!.material.uniforms.uPixelRatio.value = 1.0;
              deepSpaceDust!.material.uniforms.uPixelRatio.value = 1.0;
            }
          } else {
            slowFrameStreak = Math.max(0, slowFrameStreak - 1);
          }
        }

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        // --- STAGE TIMELINE WEIGHTS ---
        // Stage 1 (0–1.5s): Deep space emergence
        const deepExposure = 0.14 + smoothstep(0.0, 1.0, elapsed) * 0.86;
        const starReveal = 0.12 + smoothstep(0.05, 1.25, elapsed) * 0.88;

        // Stage 2 (1.5–3.0s): Black hole & accretion disk encounter
        const diskRamp =
          smoothstep(0.45, 1.45, elapsed) * 0.28 +
          smoothstep(1.45, 2.75, elapsed) * 0.94;
        const lensing = 0.72 + smoothstep(1.2, 3.0, elapsed) * 0.34;

        // Stage 3 (3.0–4.0s): Event horizon acceleration & smooth plunge into darkness
        const warpStretch = smoothstep(2.95, 3.85, elapsed);
        const horizonFade = 1.0 - smoothstep(3.62, 4.02, elapsed);

        // Stage 4 (4.0–6.0s): Curved 3D Wormhole travel
        const wormholeReveal =
          smoothstep(3.88, 4.28, elapsed) *
          (1.0 - smoothstep(6.25, 6.85, elapsed));
        const wormholeTravel = easeInOutCubic(
          clamp01((elapsed - 3.92) / 2.25)
        );
        const exitFlare = smoothstep(5.35, 6.15, elapsed);

        // Stage 5 (6.0–7.0s): Luminous optical aperture into Hero Reveal
        const revealLight = smoothstep(5.85, 6.55, elapsed);

        if (!titleTriggered && elapsed >= 5.92) {
          titleTriggered = true;
          setShowFinalTitle(true);
        }

        // --- CONTINUOUS CAMERA CHOREOGRAPHY ---
        if (elapsed < 3.98) {
          if (elapsed < 1.5) {
            const p1 = easeInOutCubic(elapsed / 1.5);
            camera.position.lerpVectors(camPosStart, camPosEncounter, p1);
            camera.fov = THREE.MathUtils.lerp(46, 48, p1);
            lookTarget.set(
              Math.sin(elapsed * 0.35) * 0.16,
              Math.cos(elapsed * 0.28) * 0.1,
              0
            );
          } else if (elapsed < 3.0) {
            const p2 = easeInOutCubic((elapsed - 1.5) / 1.5);
            camera.position.lerpVectors(camPosEncounter, camPosOrbit, p2);
            camera.position.x += Math.sin(p2 * Math.PI) * 1.15;
            camera.position.y += Math.sin(p2 * Math.PI) * 0.28;
            camera.fov = THREE.MathUtils.lerp(48, 52, p2);
            lookTarget.set(0.08 * (1 - p2), 0.04 * (1 - p2), 0);
          } else {
            const p3 = Math.pow(clamp01((elapsed - 3.0) / 0.98), 1.85);
            camera.position.lerpVectors(camPosOrbit, camPosHorizon, p3);
            camera.fov = THREE.MathUtils.lerp(52, 65, p3);
            lookTarget.set(0, 0, -p3 * 1.2);
          }

          camera.up.set(Math.sin(elapsed * 0.25) * 0.04, 1, 0).normalize();
          camera.lookAt(lookTarget);
          camera.updateProjectionMatrix();
          camera.updateMatrixWorld();
        } else {
          // Stage 4–5: Curved 3D flight along CatmullRomCurve3 spline
          const camU = 0.02 + wormholeTravel * 0.7;
          const lookU = Math.min(camU + 0.085, 0.98);

          wormholeCurve.getPointAt(camU, curvePoint);
          wormholeCurve.getPointAt(lookU, curveAhead);

          camera.position.copy(curvePoint);
          const bankAngle =
            Math.sin((elapsed - 4.0) * 1.35) * 0.16 * wormholeReveal;
          camera.up.set(Math.sin(bankAngle), Math.cos(bankAngle), 0).normalize();
          camera.lookAt(curveAhead);

          const targetFov =
            62 + smoothstep(4.0, 5.4, elapsed) * 13 - exitFlare * 5;
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
          camera.updateMatrixWorld();
        }

        // Sync BlackHole Raymarcher with live 3D Camera Basis
        const showBlackHole = horizonFade > 0.002 && elapsed < 4.08;
        bhMesh.visible = showBlackHole;

        if (showBlackHole) {
          camera.matrixWorld.extractBasis(camRight, camUp, camForward);
          camForward.negate();

          bhUniforms.uTime.value = elapsed;
          bhUniforms.uCameraPos.value.copy(camera.position);
          bhUniforms.uCameraForward.value.copy(camForward);
          bhUniforms.uCameraRight.value.copy(camRight);
          bhUniforms.uCameraUp.value.copy(camUp);
          bhUniforms.uTanHalfFov.value = Math.tan(
            THREE.MathUtils.degToRad(camera.fov) * 0.5
          );
          bhUniforms.uAspect.value = camera.aspect;
          bhUniforms.uExposure.value = deepExposure;
          bhUniforms.uStarBrightness.value = starReveal;
          bhUniforms.uDiskIntensity.value = diskRamp;
          bhUniforms.uLensingStrength.value = lensing;
          bhUniforms.uWarpStreak.value = warpStretch;
          bhUniforms.uHorizonFade.value = horizonFade;
        }

        // Sync 3D Orbital Accretion & Parallax Dust
        const particleFade = horizonFade * deepExposure;
        orbitalParticles?.update(
          elapsed,
          smoothstep(0.95, 2.2, elapsed) * 0.9 * particleFade
        );
        deepSpaceDust?.update(
          elapsed,
          starReveal * 0.85 * particleFade,
          warpStretch
        );

        // Sync 3D Wormhole Mesh & Spline Light Streaks
        const showWormhole = wormholeReveal > 0.002 && elapsed > 3.85;
        wormholeMesh.visible = showWormhole;
        if (showWormhole) {
          const camU = 0.02 + wormholeTravel * 0.7;
          const speedFactor = 0.45 + smoothstep(4.0, 5.3, elapsed) * 0.95;
          wormholeUniforms.uTime.value = elapsed;
          wormholeUniforms.uReveal.value = wormholeReveal;
          wormholeUniforms.uWarpIntensity.value =
            0.55 + smoothstep(4.1, 5.4, elapsed) * 0.45;
          wormholeUniforms.uSpeedFactor.value = speedFactor;
          wormholeUniforms.uExitFlare.value = exitFlare;
          wormholeUniforms.uCameraProgress.value = camU;

          wormholeStreaks?.update(
            camU,
            dt,
            0.16 + speedFactor * 0.18,
            wormholeReveal * (1.0 - exitFlare * 0.5),
            camera.position
          );
        } else if (wormholeStreaks) {
          wormholeStreaks.mesh.visible = false;
        }

        // Sync HDR Bloom & Optical Post-Processing
        if (bloomPass) {
          bloomPass.strength =
            0.42 + diskRamp * 0.24 + wormholeReveal * 0.28 + exitFlare * 0.35;
          bloomPass.radius = 0.58 + exitFlare * 0.25;
        }

        if (postPass) {
          const stage3Blur = warpStretch * 0.55 * horizonFade;
          const stage4Blur =
            wormholeReveal * (0.42 + smoothstep(4.1, 5.6, elapsed) * 0.45);
          postPass.uniforms.uMotionBlur.value = Math.max(stage3Blur, stage4Blur);
          postPass.uniforms.uChromatic.value = Math.max(
            warpStretch * 0.45 * horizonFade,
            wormholeReveal * 0.65
          );
          postPass.uniforms.uRevealLight.value = revealLight;
          postPass.uniforms.uTime.value = elapsed;
        } else if (lightVeilRef.current && elapsed > 5.8) {
          const wave = Math.sin(revealLight * Math.PI);
          lightVeilRef.current.style.opacity = String(wave * 0.65);
          lightVeilRef.current.style.transform = `scale(${0.4 + revealLight * 1.45})`;
        }

        if (canvasWrapRef.current && elapsed > 6.2) {
          const fadeOut = 1.0 - smoothstep(6.2, 6.9, elapsed);
          canvasWrapRef.current.style.opacity = String(fadeOut);
        }

        if (composer) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }

        if (elapsed >= TOTAL_DURATION || wallElapsed >= 14.0) {
          triggerExit(360);
        } else {
          rafId = requestAnimationFrame(animate);
        }
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);

        if (renderer) {
          renderer.domElement.removeEventListener(
            "webglcontextlost",
            handleContextLost
          );
        }

        orbitalParticles?.dispose();
        deepSpaceDust?.dispose();
        wormholeStreaks?.dispose();

        disposableGeometries.forEach((g) => g.dispose());
        disposableMaterials.forEach((m) => m.dispose());

        renderPass?.dispose();
        bloomPass?.dispose();
        postPass?.dispose();
        outputPass?.dispose();
        renderTarget?.dispose();
        composer?.dispose();

        scene.clear();

        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      const revealTimer = window.setTimeout(() => {
        setFallbackMode(true);
        setShowFinalTitle(true);
      }, 40);
      const exitTimer = window.setTimeout(() => {
        triggerExit(420);
      }, 1500);
      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(exitTimer);
      };
    }
  }, [completeSequence, triggerExit]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[1000] overflow-hidden bg-[#020306] text-[#f5f3ef] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic portfolio introduction"
    >
      <div
        ref={canvasWrapRef}
        className="absolute inset-0 will-change-[opacity]"
      >
        <div ref={mountRef} className="w-full h-full" />
      </div>

      {fallbackMode && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,#17131d_0%,#05060b_55%,#020306_100%)]"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1.08, opacity: 0.85 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-64 h-64 rounded-full border border-amber-200/20 shadow-[0_0_90px_rgba(232,175,112,0.22)] bg-[#020306]"
          />
        </div>
      )}

      <div
        ref={lightVeilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-0 bg-[radial-gradient(circle_at_center,rgba(255,244,226,0.55)_0%,rgba(218,230,248,0.18)_38%,transparent_70%)] will-change-transform"
      />

      {showFinalTitle && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
        >
          <h2 className="font-display text-4xl sm:text-6xl font-semibold tracking-[-0.04em] text-[#f7f5f0]">
            Roshan G.
          </h2>
          <p className="mt-3 font-sans text-sm sm:text-base font-medium tracking-[0.06em] text-[#cfc9dc]">
            Full-Stack Developer &amp; AI Product Builder
          </p>
        </motion.div>
      )}

      <div className="absolute bottom-7 right-6 sm:bottom-9 sm:right-10 z-20 flex items-center gap-4">
        <button
          type="button"
          onClick={() => triggerExit(280)}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#090b12]/75 px-5 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#f4f2ee] backdrop-blur-md transition-all duration-200 hover:border-white/50 hover:bg-[#141724] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c4b5fd] cursor-pointer"
        >
          Skip Intro
          <span aria-hidden="true" className="text-[13px] leading-none">
            →
          </span>
        </button>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-[2px] bg-white/10"
      >
        <span
          ref={progressBarRef}
          className="block h-full w-full origin-left bg-gradient-to-r from-[#d8b48a]/70 via-[#e8e4dc] to-[#a9bfea]/80"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </motion.div>
  );
}
