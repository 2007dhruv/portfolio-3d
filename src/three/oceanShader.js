import * as THREE from 'three';
import { SCENE_THEMES } from './themeConfig';

export function createOceanMesh(segments = 128) {
  const geometry = new THREE.PlaneGeometry(170, 170, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const uniforms = {
    uTime: { value: 0 },
    uDetail: { value: 1.0 },
    uDeepColor: { value: SCENE_THEMES.night.oceanDeep.clone() },
    uMidColor: { value: SCENE_THEMES.night.oceanMid.clone() },
    uShallowColor: { value: SCENE_THEMES.night.oceanShallow.clone() },
    uFoamColor: { value: SCENE_THEMES.night.oceanFoam.clone() },
    uHorizonColor: { value: SCENE_THEMES.night.skyHorizon.clone() },
    uMidSkyColor: { value: SCENE_THEMES.night.skyMid.clone() },
    uZenithColor: { value: SCENE_THEMES.night.skyZenith.clone() },
    uSunSpecColor: { value: SCENE_THEMES.night.sunSpecColor.clone() },
    uCelestialDir: { value: SCENE_THEMES.night.celestialDir.clone() },
    uIsDay: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vElevation;
      varying vec3 vWaveNormal;

      vec3 gerstnerOffset(vec2 p, float t) {
        vec3 offset = vec3(0.0);

        float ph1 = dot(p, vec2(0.32, 0.24)) + t * 1.15;
        offset.y += sin(ph1) * 0.16;
        offset.xz += vec2(0.32, 0.24) * cos(ph1) * 0.14;

        float ph2 = dot(p, vec2(-0.48, 0.36)) + t * 1.45;
        offset.y += sin(ph2) * 0.09;
        offset.xz += vec2(-0.48, 0.36) * cos(ph2) * 0.08;

        float ph3 = dot(p, vec2(0.75, -0.62)) - t * 1.85;
        offset.y += sin(ph3) * 0.045;

        float ph4 = dot(p, vec2(-1.15, -0.95)) + t * 2.25;
        offset.y += sin(ph4) * 0.025;

        float r = length(p);
        float shoreWave = sin(r * 2.6 - t * 2.1) * exp(-max(r - 1.5, 0.0) * 0.24) * 0.075;
        offset.y += shoreWave;

        return offset;
      }

      void main() {
        vec3 base = position;
        vec3 disp = gerstnerOffset(base.xz, uTime);
        vec3 pos = base + disp;

        float eps = 0.16;
        float h = disp.y;
        float hx = gerstnerOffset(base.xz + vec2(eps, 0.0), uTime).y;
        float hz = gerstnerOffset(base.xz + vec2(0.0, eps), uTime).y;

        vWaveNormal = normalize(vec3(h - hx, eps, h - hz));
        vElevation = h;

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDetail;
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uShallowColor;
      uniform vec3 uFoamColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uZenithColor;
      uniform vec3 uSunSpecColor;
      uniform vec3 uCelestialDir;
      uniform float uIsDay;

      varying vec3 vWorldPos;
      varying float vElevation;
      varying vec3 vWaveNormal;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      // Value noise returning vec3(value, dFdx, dFdy) in ONE pass (3x faster than finite diffs!)
      vec3 noiseDeriv(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        vec2 du = 6.0 * f * (1.0 - f);

        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));

        float k0 = a;
        float k1 = b - a;
        float k2 = c - a;
        float k3 = a - b - c + d;

        float val = k0 + k1 * u.x + k2 * u.y + k3 * u.x * u.y;
        vec2 grad = du * (vec2(k1, k2) + k3 * u.yx);
        return vec3(val, grad);
      }

      // Fast multi-scale analytic ripple normal perturbation
      vec3 computeRippleNormal(vec2 p, float t, out float foamTex) {
        vec3 n1 = noiseDeriv(p * 1.1 + vec2(t * 0.24, -t * 0.19));
        vec3 n2 = noiseDeriv(p * 2.4 + vec2(-t * 0.33, t * 0.27));
        vec3 n3 = noiseDeriv(p * 5.2 + vec2(t * 0.42, t * 0.36));

        vec2 grad = n1.yz * 0.55 + n2.yz * 0.32 + n3.yz * 0.18;
        foamTex = n1.x * 0.55 + n2.x * 0.45;
        return normalize(vec3(-grad.x, 1.0, -grad.y));
      }

      float causticPattern(vec2 uv, float t) {
        vec2 p = uv * 0.65;
        float c = 0.0;
        for (int i = 0; i < 2; i++) {
          float fi = float(i + 1);
          p += vec2(
            sin(p.y * 1.65 * fi + t * 0.72),
            cos(p.x * 1.55 * fi - t * 0.68)
          ) * 0.45;
          c += abs(sin(p.x + p.y + t * 0.44 * fi));
        }
        return pow(clamp(1.0 - c * 0.5, 0.0, 1.0), 2.8);
      }

      vec3 sampleSkyReflection(vec3 reflDir) {
        float y = clamp(reflDir.y, 0.0, 1.0);
        vec3 s = mix(uHorizonColor, uMidSkyColor, smoothstep(0.0, 0.3, y));
        s = mix(s, uZenithColor, smoothstep(0.24, 0.9, y));
        float sunRefl = max(dot(reflDir, normalize(uCelestialDir)), 0.0);
        s += uSunSpecColor * (pow(sunRefl, 18.0) * 0.45);
        return s;
      }

      void main() {
        vec2 xz = vWorldPos.xz;
        float dist = length(xz);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 lightDir = normalize(uCelestialDir);

        float detailFade = (1.0 - smoothstep(12.0, 50.0, dist)) * uDetail;

        float foamNoise = 0.5;
        vec3 rippleN = computeRippleNormal(xz, uTime, foamNoise);
        vec3 N = normalize(vWaveNormal + vec3(rippleN.x, 0.0, rippleN.z) * (0.45 * detailFade));

        float centerAura = exp(-dist * 0.075);
        vec3 waterBase = mix(uDeepColor, uMidColor, clamp(centerAura * 1.2 + 0.25, 0.0, 1.0));

        float crestSSS = smoothstep(-0.02, 0.24, vElevation) * (0.45 + 0.55 * max(dot(viewDir, -lightDir), 0.0));
        waterBase = mix(waterBase, uShallowColor, clamp(crestSSS * (0.55 + 0.35 * uIsDay), 0.0, 0.85));

        float caustics = causticPattern(xz, uTime) * detailFade;
        waterBase += uShallowColor * caustics * (0.28 + 0.3 * centerAura);

        float fresnel = clamp(0.03 + 0.97 * pow(1.0 - max(dot(viewDir, N), 0.0), 4.2), 0.0, 1.0);
        vec3 reflDir = reflect(-viewDir, N);
        vec3 skyRefl = sampleSkyReflection(reflDir);
        vec3 col = mix(waterBase, skyRefl, fresnel * 0.82);

        vec3 halfVec = normalize(lightDir + viewDir);
        float specTight = pow(max(dot(N, halfVec), 0.0), 210.0);
        float specBroad = pow(max(dot(N, halfVec), 0.0), 28.0);
        col += uSunSpecColor * (specTight * 1.65 + specBroad * 0.28);

        float shoreBand = exp(-pow((dist - 1.95 - sin(uTime * 1.6 + xz.x) * 0.08) * 1.75, 2.0));
        float shoreFoam = smoothstep(0.32, 0.68, shoreBand * (0.55 + foamNoise * 0.9));
        float crestFoam = smoothstep(0.15, 0.28, vElevation + (foamNoise - 0.5) * 0.14) * detailFade * 0.45;
        float totalFoam = clamp(shoreFoam * 0.85 + crestFoam, 0.0, 1.0);
        col = mix(col, uFoamColor, totalFoam * (0.55 + 0.35 * uIsDay));

        float horizonBlend = smoothstep(22.0, 76.0, dist);
        col = mix(col, uHorizonColor, horizonBlend);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = 0;

  return {
    mesh,
    update(time, blendedTheme, detailOverride) {
      uniforms.uTime.value = time;
      if (typeof detailOverride === 'number') {
        uniforms.uDetail.value = detailOverride;
      }
      uniforms.uDeepColor.value.copy(blendedTheme.oceanDeep);
      uniforms.uMidColor.value.copy(blendedTheme.oceanMid);
      uniforms.uShallowColor.value.copy(blendedTheme.oceanShallow);
      uniforms.uFoamColor.value.copy(blendedTheme.oceanFoam);
      uniforms.uHorizonColor.value.copy(blendedTheme.skyHorizon);
      uniforms.uMidSkyColor.value.copy(blendedTheme.skyMid);
      uniforms.uZenithColor.value.copy(blendedTheme.skyZenith);
      uniforms.uSunSpecColor.value.copy(blendedTheme.sunSpecColor);
      uniforms.uCelestialDir.value.copy(blendedTheme.celestialDir);
      uniforms.uIsDay.value = blendedTheme.isDay;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
