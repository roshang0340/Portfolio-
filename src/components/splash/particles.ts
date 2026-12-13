import * as THREE from "three";

const DISK_NORMAL = new THREE.Vector3(0.075, 0.962, 0.262).normalize();

export interface OrbitalParticlesHandle {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
  update: (time: number, opacity: number) => void;
  dispose: () => void;
}

export interface DeepSpaceDustHandle {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
  update: (time: number, opacity: number, stretch: number) => void;
  dispose: () => void;
}

export interface WormholeStreaksHandle {
  mesh: THREE.InstancedMesh;
  material: THREE.ShaderMaterial;
  geometry: THREE.PlaneGeometry;
  update: (
    cameraU: number,
    dt: number,
    speed: number,
    reveal: number,
    cameraPos: THREE.Vector3
  ) => void;
  dispose: () => void;
}

/**
 * GPU-driven 3D Keplerian orbital accretion wisps & cosmic dust around the black hole.
 * Differential orbital rotation runs entirely in the vertex shader (zero CPU buffer uploads).
 */
export function createOrbitalAccretionParticles(
  count: number
): OrbitalParticlesHandle {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const radii = new Float32Array(count);
  const angles = new Float32Array(count);
  const heights = new Float32Array(count);
  const speeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const temps = new Float32Array(count);

  const uAxis = new THREE.Vector3(0, 0, 1).cross(DISK_NORMAL).normalize();
  const vAxis = new THREE.Vector3().crossVectors(DISK_NORMAL, uAxis).normalize();

  for (let i = 0; i < count; i++) {
    const r = 3.9 + Math.pow(Math.random(), 1.35) * 9.8;
    const angle = Math.random() * Math.PI * 2;
    const spread = 0.08 + (r - 3.9) * 0.045;
    const h = (Math.random() - 0.5) * spread * 2.0;

    radii[i] = r;
    angles[i] = angle;
    heights[i] = h;
    speeds[i] = 1.9 / Math.pow(r / 1.45, 1.32);
    sizes[i] = 0.7 + Math.random() * 1.9;
    temps[i] = Math.min(1, Math.max(0, (r - 3.9) / 9.8));

    // Bounding sphere anchor positions
    positions[i * 3] = (uAxis.x * Math.cos(angle) + vAxis.x * Math.sin(angle)) * r;
    positions[i * 3 + 1] =
      (uAxis.y * Math.cos(angle) + vAxis.y * Math.sin(angle)) * r +
      DISK_NORMAL.y * h;
    positions[i * 3 + 2] =
      (uAxis.z * Math.cos(angle) + vAxis.z * Math.sin(angle)) * r +
      DISK_NORMAL.z * h;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
  geometry.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
  geometry.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aTemp", new THREE.BufferAttribute(temps, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
      uDiskNormal: { value: DISK_NORMAL },
      uAxis: { value: uAxis },
      uVAxis: { value: vAxis },
    },
    vertexShader: /* glsl */ `
      attribute float aRadius;
      attribute float aAngle;
      attribute float aHeight;
      attribute float aSpeed;
      attribute float aSize;
      attribute float aTemp;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uDiskNormal;
      uniform vec3 uAxis;
      uniform vec3 uVAxis;

      varying float vTemp;
      varying float vAlpha;

      void main() {
        float phi = aAngle + uTime * aSpeed;
        vec3 orbitalPos = (uAxis * cos(phi) + uVAxis * sin(phi)) * aRadius + uDiskNormal * aHeight;

        vec4 mvPosition = modelViewMatrix * vec4(orbitalPos, 1.0);
        float dist = max(-mvPosition.z, 0.5);

        gl_PointSize = clamp((aSize * 28.0 * uPixelRatio) / dist, 1.0, 14.0);
        gl_Position = projectionMatrix * mvPosition;

        vTemp = aTemp;
        vAlpha = smoothstep(0.6, 3.0, dist);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uOpacity;
      varying float vTemp;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = dot(uv, uv);
        if (d > 0.25) discard;

        float glow = exp(-d * 18.0);
        vec3 innerCol = vec3(1.0, 0.93, 0.82);
        vec3 midCol = vec3(0.92, 0.58, 0.26);
        vec3 outerCol = vec3(0.46, 0.24, 0.16);
        vec3 col = vTemp < 0.4
          ? mix(innerCol, midCol, vTemp / 0.4)
          : mix(midCol, outerCol, (vTemp - 0.4) / 0.6);

        gl_FragColor = vec4(col * glow * 1.15, glow * uOpacity * vAlpha * 0.72);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    material,
    geometry,
    update: (time, opacity) => {
      material.uniforms.uTime.value = time;
      material.uniforms.uOpacity.value = opacity;
      points.visible = opacity > 0.005;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * 3D foreground cosmic dust & parallax star field giving spatial depth during camera approach.
 */
export function createDeepSpaceDust(count: number): DeepSpaceDustHandle {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const warmTint = new THREE.Color("#ffd9b3");
  const coolTint = new THREE.Color("#b7d0f2");
  const neutralTint = new THREE.Color("#e8ecf5");

  for (let i = 0; i < count; i++) {
    // Distribute around the camera approach corridor while avoiding direct singularity overlap
    const z = -14 + Math.random() * 48;
    const radial = 4.2 + Math.pow(Math.random(), 0.75) * 26;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radial;
    positions[i * 3 + 1] = Math.sin(angle) * radial * 0.72;
    positions[i * 3 + 2] = z;

    const r = Math.random();
    const c =
      r < 0.28
        ? warmTint
        : r < 0.68
        ? neutralTint
        : coolTint;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = 0.65 + Math.pow(Math.random(), 2.2) * 2.2;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uStretch: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;

      uniform float uTime;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.22 + position.z * 0.15) * 0.12;
        p.y += cos(uTime * 0.18 + position.x * 0.15) * 0.12;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        float dist = max(-mvPosition.z, 0.35);

        gl_PointSize = clamp((aSize * 24.0 * uPixelRatio) / dist, 1.0, 9.0);
        gl_Position = projectionMatrix * mvPosition;

        vColor = aColor;
        vAlpha = smoothstep(0.4, 2.5, dist) * smoothstep(52.0, 12.0, dist);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = dot(uv, uv);
        if (d > 0.25) discard;
        float strength = exp(-d * 20.0);
        gl_FragColor = vec4(vColor * strength, strength * uOpacity * vAlpha * 0.78);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    material,
    geometry,
    update: (time, opacity, stretch) => {
      material.uniforms.uTime.value = time;
      material.uniforms.uOpacity.value = opacity;
      material.uniforms.uStretch.value = stretch;
      points.visible = opacity > 0.005;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * 3D spline-aligned relativistic light streaks inside the curved wormhole tunnel.
 */
export function createWormholeStreaks(
  curve: THREE.CatmullRomCurve3,
  count: number
): WormholeStreaksHandle {
  const LUT_SAMPLES = 256;
  const posLUT: THREE.Vector3[] = [];
  const tanLUT: THREE.Vector3[] = [];
  const normLUT: THREE.Vector3[] = [];
  const binormLUT: THREE.Vector3[] = [];

  const frenet = curve.computeFrenetFrames(LUT_SAMPLES - 1, false);
  for (let i = 0; i < LUT_SAMPLES; i++) {
    const u = i / (LUT_SAMPLES - 1);
    posLUT.push(curve.getPointAt(u));
    tanLUT.push(frenet.tangents[i].clone().normalize());
    normLUT.push(frenet.normals[i].clone().normalize());
    binormLUT.push(frenet.binormals[i].clone().normalize());
  }

  // Tapered ribbon quad oriented along local +Z
  const geometry = new THREE.PlaneGeometry(0.06, 1.0);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uReveal: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vTint;
      void main() {
        vUv = uv;
        // Derive subtle color variation from instance translation seed
        vTint = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uReveal;
      varying vec2 vUv;
      varying float vTint;

      void main() {
        float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
        across = pow(max(across, 0.0), 1.8);
        float along = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.35, vUv.y);

        vec3 coolSilver = vec3(0.76, 0.88, 1.0);
        vec3 warmGold = vec3(0.98, 0.78, 0.56);
        vec3 col = mix(coolSilver, warmGold, step(0.68, vTint));

        float alpha = across * along * uReveal * 0.85;
        gl_FragColor = vec4(col * 1.4, alpha);
      }
    `,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;

  const tProgress = new Float32Array(count);
  const angles = new Float32Array(count);
  const radii = new Float32Array(count);
  const speeds = new Float32Array(count);
  const lengths = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    tProgress[i] = Math.random() * 0.42;
    angles[i] = Math.random() * Math.PI * 2;
    radii[i] = 1.6 + Math.random() * 5.2;
    speeds[i] = 0.65 + Math.random() * 1.15;
    lengths[i] = 1.8 + Math.random() * 3.6;
  }

  // Reusable scratch objects (zero per-frame GC churn)
  const scratchPos = new THREE.Vector3();
  const scratchToCam = new THREE.Vector3();
  const scratchSide = new THREE.Vector3();
  const scratchNormal = new THREE.Vector3();
  const scratchTan = new THREE.Vector3();
  const scratchMat = new THREE.Matrix4();

  return {
    mesh,
    material,
    geometry,
    update: (cameraU, dt, speed, reveal, cameraPos) => {
      material.uniforms.uReveal.value = reveal;
      mesh.visible = reveal > 0.005;
      if (!mesh.visible) return;

      const windowDepth = 0.38;

      for (let i = 0; i < count; i++) {
        tProgress[i] -= dt * speed * speeds[i];
        if (tProgress[i] < -0.02) {
          tProgress[i] = windowDepth * (0.65 + Math.random() * 0.35);
        }

        const u = THREE.MathUtils.clamp(cameraU + tProgress[i], 0, 0.999);
        const lutIdx = Math.min(
          LUT_SAMPLES - 1,
          Math.floor(u * (LUT_SAMPLES - 1))
        );

        const base = posLUT[lutIdx];
        const tan = tanLUT[lutIdx];
        const norm = normLUT[lutIdx];
        const binorm = binormLUT[lutIdx];

        const a = angles[i] + u * 2.2;
        const r = radii[i];

        scratchPos
          .copy(base)
          .addScaledVector(norm, Math.cos(a) * r)
          .addScaledVector(binorm, Math.sin(a) * r);

        scratchTan.copy(tan).multiplyScalar(lengths[i] * (0.7 + speed * 2.6));
        scratchToCam.subVectors(cameraPos, scratchPos).normalize();
        scratchSide.crossVectors(scratchToCam, tan).normalize();
        if (scratchSide.lengthSq() < 0.001) {
          scratchSide.copy(norm);
        }
        scratchNormal.crossVectors(scratchSide, tan).normalize();

        // Construct billboarded-around-tangent basis matrix
        scratchMat.makeBasis(scratchSide, scratchTan, scratchNormal);
        scratchMat.setPosition(scratchPos);
        mesh.setMatrixAt(i, scratchMat);
      }

      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
