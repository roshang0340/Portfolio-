export const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uMotionBlur: { value: 0.0 },
    uChromatic: { value: 0.0 },
    uVignette: { value: 0.42 },
    uRevealLight: { value: 0.0 },
    uTime: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;

    uniform sampler2D tDiffuse;
    uniform float uMotionBlur;
    uniform float uChromatic;
    uniform float uVignette;
    uniform float uRevealLight;
    uniform float uTime;

    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float radius = length(centered);
      vec2 dir = radius > 1e-4 ? centered / radius : vec2(0.0);

      // Subtle optical chromatic dispersion at peripheral lensing / warp velocities
      float disp = uChromatic * pow(radius, 1.6) * 0.012;
      vec2 rUv = vUv + dir * disp;
      vec2 bUv = vUv - dir * disp;

      vec3 col;
      if (uMotionBlur > 0.002) {
        vec3 accum = vec3(0.0);
        float totalW = 0.0;
        float blurScale = uMotionBlur * smoothstep(0.08, 0.88, radius) * 0.055;
        for (int i = 0; i < 6; i++) {
          float fi = float(i) / 5.0;
          float w = 1.0 - fi * 0.55;
          vec2 offset = centered * (fi * blurScale);
          vec3 tap = vec3(
            texture2D(tDiffuse, rUv - offset).r,
            texture2D(tDiffuse, vUv - offset).g,
            texture2D(tDiffuse, bUv - offset).b
          );
          accum += tap * w;
          totalW += w;
        }
        col = accum / totalW;
      } else {
        col = vec3(
          texture2D(tDiffuse, rUv).r,
          texture2D(tDiffuse, vUv).g,
          texture2D(tDiffuse, bUv).b
        );
      }

      // Subtle cinematic vignette
      float vig = 1.0 - smoothstep(0.45, 1.05, radius) * uVignette;
      col *= vig;

      // Stage 5 expanding luminous optical aperture wave into dark hero reveal
      if (uRevealLight > 0.001) {
        float wavePos = mix(0.02, 1.35, uRevealLight);
        float ring = exp(-pow((radius - wavePos) / 0.24, 2.0));
        float centerFlash = exp(-pow(radius / 0.34, 2.0)) * (1.0 - smoothstep(0.32, 0.85, uRevealLight));
        vec3 flareColor = vec3(1.0, 0.94, 0.84);
        col += flareColor * (ring * 1.45 + centerFlash * 1.65) * sin(clamp(uRevealLight, 0.0, 1.0) * 3.14159);
        vec3 heroVoid = vec3(0.009, 0.011, 0.018);
        float innerClear = smoothstep(0.18, 0.92, uRevealLight) * (1.0 - smoothstep(wavePos - 0.15, wavePos + 0.18, radius));
        col = mix(col, heroVoid, innerClear * 0.92);
      }

      // Extremely subtle analog cinema micro-grain to avoid dark gradient banding
      float grain = (hash12(vUv * 900.0 + fract(uTime * 17.3)) - 0.5) * 0.008;
      col = max(col + grain, vec3(0.0));

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
