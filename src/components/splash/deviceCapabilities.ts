export type SplashQualityTier = "high" | "medium" | "fallback";

export interface SplashCapabilities {
  tier: SplashQualityTier;
  reducedMotion: boolean;
  webglAvailable: boolean;
  usePostProcessing: boolean;
  maxPixelRatio: number;
  raymarchScale: number;
  raymarchSteps: number;
  diskParticleCount: number;
  starParticleCount: number;
  wormholeParticleCount: number;
  wormholeTubularSegments: number;
  wormholeRadialSegments: number;
}

/**
 * Probes browser motion preferences, WebGL capability, and hardware/software renderer
 * heuristics to select an adaptive rendering profile targeting smooth 60 FPS playback.
 */
export function detectSplashCapabilities(): SplashCapabilities {
  if (typeof window === "undefined") {
    return fallbackProfile(true);
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) {
    return fallbackProfile(true);
  }

  let hasWebGL2 = false;
  let hasWebGL1 = false;
  let isSoftwareRenderer = false;

  try {
    const probeCanvas = document.createElement("canvas");
    const gl2 = probeCanvas.getContext("webgl2", {
      antialias: false,
      powerPreference: "high-performance",
    }) as WebGL2RenderingContext | null;

    const gl =
      gl2 ||
      ((probeCanvas.getContext("webgl") ||
        probeCanvas.getContext(
          "experimental-webgl"
        )) as WebGLRenderingContext | null);

    if (gl2) {
      hasWebGL2 = true;
    } else if (gl) {
      hasWebGL1 = true;
    }

    if (gl) {
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        const rendererStr = String(
          gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
        ).toLowerCase();
        isSoftwareRenderer =
          rendererStr.includes("swiftshader") ||
          rendererStr.includes("llvmpipe") ||
          rendererStr.includes("softpipe") ||
          rendererStr.includes("basic render");
      }
    }
  } catch {
    return fallbackProfile(false);
  }

  if (!hasWebGL2 && !hasWebGL1) {
    return fallbackProfile(false);
  }

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData ?? false;
  const isTouchMobile =
    width < 768 ||
    (window.matchMedia("(pointer: coarse)").matches && width < 1024);

  const isLowCapability =
    saveData ||
    isTouchMobile ||
    isSoftwareRenderer ||
    cores <= 2 ||
    memory < 4 ||
    !hasWebGL2;

  if (isLowCapability) {
    return {
      tier: "medium",
      reducedMotion: false,
      webglAvailable: true,
      usePostProcessing: false,
      maxPixelRatio: isSoftwareRenderer ? 1.0 : 1.25,
      raymarchScale: isSoftwareRenderer ? 0.5 : 0.65,
      raymarchSteps: isSoftwareRenderer ? 30 : 38,
      diskParticleCount: isSoftwareRenderer ? 280 : 460,
      starParticleCount: isSoftwareRenderer ? 240 : 360,
      wormholeParticleCount: isSoftwareRenderer ? 280 : 440,
      wormholeTubularSegments: 100,
      wormholeRadialSegments: 24,
    };
  }

  return {
    tier: "high",
    reducedMotion: false,
    webglAvailable: true,
    usePostProcessing: true,
    maxPixelRatio: 1.5,
    raymarchScale: 0.85,
    raymarchSteps: 52,
    diskParticleCount: 1400,
    starParticleCount: 850,
    wormholeParticleCount: 1100,
    wormholeTubularSegments: 180,
    wormholeRadialSegments: 44,
  };
}

function fallbackProfile(reducedMotion: boolean): SplashCapabilities {
  return {
    tier: "fallback",
    reducedMotion,
    webglAvailable: false,
    usePostProcessing: false,
    maxPixelRatio: 1,
    raymarchScale: 1,
    raymarchSteps: 0,
    diskParticleCount: 0,
    starParticleCount: 0,
    wormholeParticleCount: 0,
    wormholeTubularSegments: 0,
    wormholeRadialSegments: 0,
  };
}
