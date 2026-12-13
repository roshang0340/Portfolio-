import * as THREE from "three";

export interface WormholeUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uReveal: THREE.IUniform<number>;
  uWarpIntensity: THREE.IUniform<number>;
  uSpeedFactor: THREE.IUniform<number>;
  uExitFlare: THREE.IUniform<number>;
  uCameraProgress: THREE.IUniform<number>;
}

/**
 * Generates a sweeping 3D curved spacetime trajectory so wormhole flight
 * banks and bends organically in 3D space rather than zooming down a straight cylinder.
 */
export function createWormholeCurve(): THREE.CatmullRomCurve3 {
  const points = [
    new THREE.Vector3(0, 0, 2),
    new THREE.Vector3(0, 0, -18),
    new THREE.Vector3(6.5, 3.2, -46),
    new THREE.Vector3(12.5, -2.5, -78),
    new THREE.Vector3(2.0, -7.5, -112),
    new THREE.Vector3(-12.0, -1.8, -148),
    new THREE.Vector3(-10.5, 6.2, -184),
    new THREE.Vector3(2.5, 3.4, -218),
    new THREE.Vector3(0.0, 0.0, -252),
  ];

  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

export const wormholeVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  uniform float uTime;
  uniform float uWarpIntensity;

  void main() {
    vUv = uv;
    float angle = uv.y * 6.28318530718;

    // Traveling gravitational tidal ripples along curved spacetime walls
    float rippleA = sin(uv.x * 46.0 - uTime * 6.8 + angle * 3.0);
    float rippleB = cos(uv.x * 23.0 - uTime * 3.9 - angle * 2.0);
    float pinch = sin(uv.x * 12.0 - uTime * 2.4) * 0.25;

    float radialOffset = (rippleA * 0.32 + rippleB * 0.21 + pinch) * uWarpIntensity;
    vec3 displaced = position + normal * radialOffset;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const wormholeFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  uniform float uTime;
  uniform float uReveal;
  uniform float uWarpIntensity;
  uniform float uSpeedFactor;
  uniform float uExitFlare;
  uniform float uCameraProgress;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = p * 2.04 + vec2(7.3, 11.9);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float dist = length(cameraPosition - vWorldPos);

    // Seamless polar coordinates around tube circumference (eliminates UV seam)
    float theta = vUv.y * 6.28318530718;
    vec2 ring = vec2(cos(theta), sin(theta));

    float flow = vUv.x * 26.0 - uTime * (1.85 + uSpeedFactor * 2.6);
    float slowFlow = vUv.x * 11.0 - uTime * (0.95 + uSpeedFactor * 1.1);

    // Domain-warped relativistic plasma and metric distortion layers
    float warpField = fbm2(vec2(slowFlow, ring.x * 1.8 + ring.y * 1.8));
    vec2 coordA = vec2(flow + warpField * 1.6, ring.x * 2.6 + ring.y * 1.4);
    vec2 coordB = vec2(flow * 1.4 - warpField * 1.1, ring.y * 2.9 - ring.x * 1.6);

    float streamA = fbm2(coordA);
    float streamB = fbm2(coordB);
    float ribbons = smoothstep(0.42, 0.88, streamA * 0.62 + streamB * 0.38);

    // Curved refracted starlight streaks embedded in the spacetime metric
    float streakPhase = sin(theta * 14.0 + warpField * 5.2 + vUv.x * 9.0);
    float longitudinalStreaks = pow(max(0.0, sin(vUv.x * 84.0 - uTime * 9.5 + streamA * 6.0)), 8.0);
    float caustic = pow(max(0.0, streakPhase), 6.0) * (0.35 + 0.65 * streamB);

    // Grazing Fresnel scattering along curved tunnel bends
    float fresnel = pow(1.0 - abs(dot(normalize(vWorldNormal), viewDir)), 1.9);

    // Physically grounded atmospheric palette (abyssal slate, silver-blue ionization, warm Hawking gold)
    vec3 abyss = vec3(0.008, 0.012, 0.024);
    vec3 ionizedBlue = vec3(0.32, 0.50, 0.78);
    vec3 silverCore = vec3(0.84, 0.90, 0.98);
    vec3 hawkingAmber = vec3(0.88, 0.58, 0.31);

    vec3 wallColor = abyss;
    wallColor += ionizedBlue * ribbons * (0.38 + 0.72 * fresnel);
    wallColor += hawkingAmber * caustic * (0.28 + 0.52 * uWarpIntensity);
    wallColor += silverCore * longitudinalStreaks * (0.35 + 0.55 * uSpeedFactor);

    // Depth attenuation and luminous destination horizon at end of tunnel
    float depthFade = exp(-dist * 0.018);
    float nearFade = smoothstep(1.2, 6.5, dist);
    float aheadFactor = smoothstep(uCameraProgress + 0.03, min(uCameraProgress + 0.34, 1.0), vUv.x);

    vec3 destinationLight = mix(vec3(0.28, 0.36, 0.52), vec3(1.0, 0.94, 0.85), uExitFlare);
    wallColor = mix(wallColor * depthFade, destinationLight * (0.55 + 1.45 * uExitFlare), aheadFactor * (0.35 + 0.65 * uExitFlare));

    // Smooth entry condensation from event horizon blackness
    float alpha = clamp((0.28 + 0.72 * (ribbons + fresnel * 0.65 + uExitFlare)) * nearFade * uReveal, 0.0, 1.0);
    wallColor *= uReveal;

    gl_FragColor = vec4(min(wallColor, vec3(6.5)), alpha);
  }
`;

export function createWormholeUniforms(): WormholeUniforms {
  return {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uWarpIntensity: { value: 0.75 },
    uSpeedFactor: { value: 0.5 },
    uExitFlare: { value: 0 },
    uCameraProgress: { value: 0 },
  };
}
