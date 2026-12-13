import * as THREE from "three";

export interface BlackHoleUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uCameraPos: THREE.IUniform<THREE.Vector3>;
  uCameraForward: THREE.IUniform<THREE.Vector3>;
  uCameraRight: THREE.IUniform<THREE.Vector3>;
  uCameraUp: THREE.IUniform<THREE.Vector3>;
  uTanHalfFov: THREE.IUniform<number>;
  uAspect: THREE.IUniform<number>;
  uDiskIntensity: THREE.IUniform<number>;
  uLensingStrength: THREE.IUniform<number>;
  uStarBrightness: THREE.IUniform<number>;
  uWarpStreak: THREE.IUniform<number>;
  uHorizonFade: THREE.IUniform<number>;
  uExposure: THREE.IUniform<number>;
  uSteps: THREE.IUniform<number>;
}

export const blackholeVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const blackholeFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform vec3 uCameraForward;
  uniform vec3 uCameraRight;
  uniform vec3 uCameraUp;
  uniform float uTanHalfFov;
  uniform float uAspect;
  uniform float uDiskIntensity;
  uniform float uLensingStrength;
  uniform float uStarBrightness;
  uniform float uWarpStreak;
  uniform float uHorizonFade;
  uniform float uExposure;
  uniform float uSteps;

  const float RS = 1.45;
  const float R_INNER = 2.55 * RS;
  const float R_OUTER = 10.6;
  const vec3 DISK_NORMAL = vec3(0.075, 0.962, 0.262);

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yxz + 19.19);
    return fract((p.xxy + p.yxx) * p.zyx);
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
    for (int i = 0; i < 3; i++) {
      v += a * noise2D(p);
      p = p * 2.08 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  vec3 starLayer(vec3 dir, float scale, float densityThreshold) {
    vec3 p = dir * scale;
    vec3 cell = floor(p);
    vec3 f = fract(p);
    vec3 rnd = hash33(cell);

    if (rnd.x < densityThreshold) {
      return vec3(0.0);
    }

    vec3 starOffset = 0.18 + 0.64 * rnd;
    vec3 delta = f - starOffset;
    float dist = length(delta);

    float size = mix(0.036, 0.088, rnd.y * rnd.y);
    float core = exp(-(dist * dist) / max(size * size, 0.0004));
    float halo = exp(-dist * 9.5) * 0.28;
    float mag = pow(rnd.z, 3.0) * 4.2 + 0.3;

    // Planck-inspired stellar temperatures (warm K-type amber to cool O/B silver-blue)
    vec3 warmStar = vec3(1.0, 0.84, 0.68);
    vec3 neutralStar = vec3(0.96, 0.97, 1.0);
    vec3 coolStar = vec3(0.76, 0.87, 1.0);
    vec3 tint = rnd.y < 0.35
      ? mix(warmStar, neutralStar, rnd.y / 0.35)
      : mix(neutralStar, coolStar, (rnd.y - 0.35) / 0.65);

    return tint * (core + halo) * mag;
  }

  vec3 sampleCelestialSky(vec3 dir, vec3 initialDir, float deflection) {
    vec3 radialAxis = normalize(dir - uCameraForward * dot(dir, uCameraForward) + vec3(1e-4));
    float angleFromForward = acos(clamp(dot(initialDir, uCameraForward), -1.0, 1.0));
    vec3 stretchedDir = normalize(
      dir - radialAxis * (uWarpStreak * 0.28 * sin(angleFromForward * 1.4))
    );

    // Subtle galactic dust plane and atmospheric depth
    float band = exp(-pow(stretchedDir.y * 2.4 + stretchedDir.x * 0.55, 2.0) * 2.4);
    vec2 skyUv = vec2(atan(stretchedDir.z, stretchedDir.x), stretchedDir.y * 2.5);
    float dust = fbm2(skyUv * 2.2 + vec2(1.4, -0.8));
    float darkLane = smoothstep(0.32, 0.68, dust);

    vec3 deepVoid = vec3(0.009, 0.012, 0.022);
    vec3 galacticMist = mix(vec3(0.032, 0.038, 0.062), vec3(0.065, 0.048, 0.040), dust);
    vec3 sky = deepVoid + galacticMist * band * (1.0 - darkLane * 0.65);

    // Subtle warm cosmic scattering near gravitationally bent regions
    float lensingHalo = smoothstep(0.18, 1.65, deflection);
    sky += vec3(0.09, 0.06, 0.042) * lensingHalo * 0.38;

    // Multi-scale procedural stars
    vec3 stars = vec3(0.0);
    stars += starLayer(stretchedDir, 60.0, 0.89) * 1.45;
    stars += starLayer(stretchedDir + vec3(0.37, 0.19, 0.71), 112.0, 0.86) * 0.9;
    stars += starLayer(stretchedDir - vec3(0.13, 0.61, 0.29), 178.0, 0.84) * 0.52;

    float einsteinBoost = 1.0 + smoothstep(0.35, 1.45, deflection) * 1.25;

    return sky + stars * uStarBrightness * einsteinBoost;
  }

  vec4 evaluateAccretionSample(vec3 pos, vec3 rayDir, vec3 nDisk, vec3 uAxis, vec3 vAxis, bool highDetail) {
    vec3 planeVec = pos - nDisk * dot(pos, nDisk);
    float r = length(planeVec);

    if (r < R_INNER * 0.86 || r > R_OUTER) {
      return vec4(0.0);
    }

    float radialNorm = clamp((r - R_INNER) / (R_OUTER - R_INNER), 0.0, 1.0);
    float innerEdge = smoothstep(R_INNER * 0.88, R_INNER * 1.14, r);
    float outerFade = pow(1.0 - radialNorm, 1.75);

    float x = dot(planeVec, uAxis);
    float z = dot(planeVec, vAxis);
    float angle = atan(z, x);

    // Differential Keplerian shear: inner plasma orbits noticeably faster
    float angularVel = 2.35 / pow(max(r / RS, 1.0), 1.32);
    float shearedAngle = angle + uTime * angularVel;
    float spiralPhase = shearedAngle + log(max(r, 0.5)) * 2.15;

    float filaments;
    if (highDetail) {
      vec2 diskCoord = vec2(r * 0.98, spiralPhase);
      float turbA = fbm2(vec2(r * 1.05, cos(spiralPhase) * 2.1 + sin(spiralPhase) * 2.1 + uTime * 0.12));
      float turbB = fbm2(vec2(r * 2.2 - uTime * 0.15, sin(spiralPhase * 2.0) * 1.8));
      float rings = 0.56 + 0.44 * sin(r * 4.5 - turbA * 4.2 + shearedAngle);
      filaments = smoothstep(0.22, 0.82, turbA * 0.65 + turbB * 0.35) * (0.55 + 0.45 * rings);
      // Avoid unused var warning
      filaments += diskCoord.x * 0.0;
    } else {
      float wave = 0.55 + 0.45 * sin(r * 4.1 + spiralPhase * 2.0);
      filaments = 0.45 + 0.45 * wave;
    }

    // Relativistic Doppler beaming: approaching plasma brightens & blue-white shifts
    vec3 tangentDir = normalize(cross(nDisk, planeVec));
    float beta = clamp(sqrt(0.46 * RS / max(r, RS * 1.2)), 0.0, 0.56);
    float cosTheta = dot(tangentDir, -rayDir);
    float gamma = inversesqrt(max(1.0 - beta * beta, 0.15));
    float doppler = clamp(1.0 / (gamma * (1.0 - beta * cosTheta)), 0.48, 1.85);
    float beaming = pow(doppler, 2.65);

    // Physical blackbody color ramp (ivory core -> warm amber -> burnt umber)
    vec3 hotCore = vec3(1.0, 0.95, 0.87);
    vec3 midGold = vec3(0.95, 0.58, 0.24);
    vec3 outerEmber = vec3(0.44, 0.16, 0.08);

    vec3 blackbody = radialNorm < 0.34
      ? mix(hotCore, midGold, radialNorm / 0.34)
      : mix(midGold, outerEmber, (radialNorm - 0.34) / 0.66);

    vec3 dopplerTint = mix(
      vec3(1.0, 0.78, 0.64),
      vec3(0.92, 0.96, 1.0),
      smoothstep(0.75, 1.35, doppler)
    );

    float density = innerEdge * outerFade * (0.30 + 0.90 * filaments);
    vec3 emission = blackbody * dopplerTint * beaming * (1.65 + (1.0 - radialNorm) * 2.45);

    return vec4(emission * density, density);
  }

  void main() {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec3 initialDir = normalize(
      uCameraForward +
      uCameraRight * (ndc.x * uAspect * uTanHalfFov) +
      uCameraUp * (ndc.y * uTanHalfFov)
    );

    vec3 nDisk = normalize(DISK_NORMAL);
    vec3 uAxis = normalize(cross(vec3(0.0, 0.0, 1.0), nDisk));
    vec3 vAxis = normalize(cross(nDisk, uAxis));

    vec3 pos = uCameraPos;
    vec3 dir = initialDir;

    vec3 accumColor = vec3(0.0);
    float transmittance = 1.0;
    bool captured = false;
    float minRadius = 999.0;

    float prevDiskH = dot(pos, nDisk);

    for (int i = 0; i < 64; i++) {
      if (float(i) >= uSteps) {
        break;
      }

      float r = length(pos);
      minRadius = min(minRadius, r);

      if (r < RS * 1.02) {
        captured = true;
        break;
      }

      if (r > 46.0 && dot(pos, dir) > 0.0) {
        break;
      }

      float diskH = dot(pos, nDisk);
      float dt = clamp(min((r - RS * 0.90) * 0.25, 0.20 + r * 0.065), 0.042, 1.35);

      if (r < R_OUTER * 1.35) {
        float diskProximity = smoothstep(1.3, 0.25, abs(diskH));
        dt = mix(dt, min(dt, max(0.046, abs(diskH) * 0.45 + 0.03)), diskProximity);
      }

      // Exact Schwarzschild null geodesic curvature
      vec3 hVec = cross(pos, dir);
      float h2 = dot(hVec, hVec);
      vec3 accel = -1.5 * RS * uLensingStrength * h2 * pos / pow(max(r, RS * 0.58), 5.0);

      vec3 nextDir = normalize(dir + accel * dt);
      vec3 nextPos = pos + 0.5 * (dir + nextDir) * dt;
      float nextDiskH = dot(nextPos, nDisk);

      // High-detail turbulent FBM evaluated right at exact plane-crossing
      if (prevDiskH * nextDiskH <= 0.0 && uDiskIntensity > 0.001) {
        float crossAlpha = abs(prevDiskH) / max(abs(prevDiskH) + abs(nextDiskH), 1e-4);
        vec3 crossPos = mix(pos, nextPos, crossAlpha);
        vec4 diskSample = evaluateAccretionSample(crossPos, nextDir, nDisk, uAxis, vAxis, true);
        float optical = clamp(diskSample.a * 0.85, 0.0, 0.92);
        accumColor += transmittance * diskSample.rgb * uDiskIntensity * 1.25;
        transmittance *= (1.0 - optical * 0.72);
      } else if (abs(nextDiskH) < 0.75 && r < R_OUTER && uDiskIntensity > 0.001) {
        // Smoothly tapered volumetric corona thickness above/below equatorial disk
        float vertTaper = smoothstep(0.75, 0.0, abs(nextDiskH));
        float vertProfile = vertTaper * exp(-abs(nextDiskH) * 3.2);
        vec4 volSample = evaluateAccretionSample(nextPos, nextDir, nDisk, uAxis, vAxis, false);
        float volAlpha = clamp(volSample.a * vertProfile * dt * 0.85, 0.0, 0.45);
        accumColor += transmittance * volSample.rgb * vertProfile * dt * uDiskIntensity * 0.72;
        transmittance *= (1.0 - volAlpha * 0.52);
      }

      if (transmittance < 0.02) {
        break;
      }

      pos = nextPos;
      dir = nextDir;
      prevDiskH = nextDiskH;
    }

    // Razor-sharp relativistic photon ring right outside the event horizon shadow
    float outsideShadow = captured ? 0.0 : 1.0;
    float photonRingBand = exp(-pow((minRadius - RS * 1.54) / (RS * 0.22), 2.0)) * outsideShadow;
    float coronaGlow = exp(-max(minRadius - RS * 1.35, 0.0) * 0.72) * 0.24 * outsideShadow;
    vec3 photonColor = vec3(1.0, 0.89, 0.74) * photonRingBand * (0.48 + 1.30 * uDiskIntensity);
    vec3 atmosphericScatter = vec3(0.45, 0.36, 0.29) * coronaGlow * (0.28 + 0.75 * uDiskIntensity);

    vec3 background = vec3(0.0);
    if (!captured) {
      float deflection = acos(clamp(dot(dir, initialDir), -1.0, 1.0));
      background = sampleCelestialSky(dir, initialDir, deflection);
    }

    vec3 finalColor =
      accumColor +
      photonColor * transmittance +
      atmosphericScatter * transmittance +
      background * transmittance;

    finalColor *= uHorizonFade * uExposure;
    finalColor = min(finalColor, vec3(10.0));

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function createBlackHoleUniforms(steps: number): BlackHoleUniforms {
  return {
    uTime: { value: 0 },
    uCameraPos: { value: new THREE.Vector3(0, 1.6, 29) },
    uCameraForward: { value: new THREE.Vector3(0, 0, -1) },
    uCameraRight: { value: new THREE.Vector3(1, 0, 0) },
    uCameraUp: { value: new THREE.Vector3(0, 1, 0) },
    uTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(48) * 0.5) },
    uAspect: { value: 16 / 9 },
    uDiskIntensity: { value: 0.0 },
    uLensingStrength: { value: 0.75 },
    uStarBrightness: { value: 0.0 },
    uWarpStreak: { value: 0.0 },
    uHorizonFade: { value: 1.0 },
    uExposure: { value: 0.12 },
    uSteps: { value: steps },
  };
}
