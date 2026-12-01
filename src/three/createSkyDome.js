import * as THREE from 'three';
import { SCENE_THEMES } from './themeConfig';

/**
 * Creates a full atmospheric sky dome with smooth horizon blending,
 * Sun/Moon disk + Mie scattering halo, subtle procedural clouds, and night stars.
 */
export function createSkyDome() {
  const geometry = new THREE.SphereGeometry(130, 48, 32);

  const uniforms = {
    uTime: { value: 0 },
    uZenithColor: { value: SCENE_THEMES.night.skyZenith.clone() },
    uMidColor: { value: SCENE_THEMES.night.skyMid.clone() },
    uHorizonColor: { value: SCENE_THEMES.night.skyHorizon.clone() },
    uCelestialDir: { value: SCENE_THEMES.night.celestialDir.clone() },
    uCelestialColor: { value: SCENE_THEMES.night.celestialColor.clone() },
    uCelestialGlow: { value: SCENE_THEMES.night.celestialGlow.clone() },
    uStarOpacity: { value: SCENE_THEMES.night.starOpacity },
    uCloudOpacity: { value: SCENE_THEMES.night.cloudOpacity },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uCelestialDir;
      uniform vec3 uCelestialColor;
      uniform vec3 uCelestialGlow;
      uniform float uStarOpacity;
      uniform float uCloudOpacity;

      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.2, 1.0);

        // Smooth 3-stop atmospheric gradient from horizon -> mid -> zenith
        float upT = clamp(h, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, upT));
        sky = mix(sky, uZenithColor, smoothstep(0.22, 0.88, upT));

        // Subtle horizon glow band so ocean & sky melt together
        float horizonGlow = exp(-abs(h) * 8.5);
        sky = mix(sky, uHorizonColor * 1.12, horizonGlow * 0.45);

        // Sun / Moon disk & atmospheric Mie halo
        float sunDot = max(dot(dir, normalize(uCelestialDir)), 0.0);
        float halo = pow(sunDot, 7.0) * 0.42 + pow(sunDot, 48.0) * 0.55;
        float disk = smoothstep(0.9985, 0.9994, sunDot);
        sky += uCelestialGlow * halo;
        sky = mix(sky, uCelestialColor * 1.35, disk * smoothstep(-0.02, 0.06, dir.y));

        // Soft drifting clouds above horizon
        if (dir.y > 0.01) {
          vec2 cloudUv = dir.xz / (dir.y + 0.28) * 1.35 + vec2(uTime * 0.012, uTime * 0.005);
          float c = fbm(cloudUv);
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(0.01, 0.22, dir.y) * smoothstep(0.95, 0.25, dir.y);
          vec3 cloudCol = mix(uHorizonColor * 1.05, vec3(1.0), 0.72);
          sky = mix(sky, cloudCol, cloudMask * uCloudOpacity);
        }

        // Crisp twinkling starfield in night mode
        if (uStarOpacity > 0.01 && dir.y > 0.02) {
          vec2 starUv = dir.xz / (dir.y + 0.5) * 48.0;
          vec2 cell = floor(starUv);
          vec2 gv = fract(starUv) - 0.5;
          float rnd = hash21(cell);
          if (rnd > 0.965) {
            float d = length(gv - (vec2(rnd, fract(rnd * 37.0)) - 0.5) * 0.6);
            float twinkle = 0.6 + 0.4 * sin(uTime * (1.5 + rnd * 3.0) + rnd * 60.0);
            float star = smoothstep(0.08, 0.01, d) * twinkle;
            sky += vec3(0.85, 0.93, 1.0) * star * uStarOpacity * smoothstep(0.02, 0.2, dir.y);
          }
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);

  return {
    mesh,
    uniforms,
    update(time, blendedTheme) {
      uniforms.uTime.value = time;
      uniforms.uZenithColor.value.copy(blendedTheme.skyZenith);
      uniforms.uMidColor.value.copy(blendedTheme.skyMid);
      uniforms.uHorizonColor.value.copy(blendedTheme.skyHorizon);
      uniforms.uCelestialDir.value.copy(blendedTheme.celestialDir);
      uniforms.uCelestialColor.value.copy(blendedTheme.celestialColor);
      uniforms.uCelestialGlow.value.copy(blendedTheme.celestialGlow);
      uniforms.uStarOpacity.value = blendedTheme.starOpacity;
      uniforms.uCloudOpacity.value = blendedTheme.cloudOpacity;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
