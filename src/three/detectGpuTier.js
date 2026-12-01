/**
 * Detects GPU capability so laptops without a dedicated graphics card
 * (Intel UHD, basic integrated GPUs, or software renderers) still run smoothly.
 */
export function detectGpuTier() {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default' }) ||
      canvas.getContext('webgl', { powerPreference: 'default' });

    if (!gl) {
      return { supported: false, tier: 'none', maxDpr: 1, oceanSegments: 64, detail: 0 };
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';

    const isSoftware = /swiftshader|llvmpipe|software|microsoft basic/i.test(rendererStr);
    const isIntegrated =
      /intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega|mali|adreno|apple gpu/i.test(
        rendererStr
      ) && !/rtx|gtx|radeon rx|radeon pro|m[1-4] (pro|max|ultra)/i.test(rendererStr);

    const isLowMemory =
      typeof navigator !== 'undefined' &&
      navigator.deviceMemory &&
      navigator.deviceMemory <= 4;

    if (isSoftware) {
      return {
        supported: true,
        tier: 'eco',
        renderer: rendererStr,
        maxDpr: 1,
        oceanSegments: 84,
        particleCount: 60,
        detail: 0.45,
      };
    }

    if (isIntegrated || isLowMemory) {
      return {
        supported: true,
        tier: 'balanced',
        renderer: rendererStr,
        maxDpr: 1.25,
        oceanSegments: 120,
        particleCount: 100,
        detail: 0.75,
      };
    }

    return {
      supported: true,
      tier: 'high',
      renderer: rendererStr,
      maxDpr: 1.75,
      oceanSegments: 160,
      particleCount: 160,
      detail: 1.0,
    };
  } catch {
    return { supported: false, tier: 'none', maxDpr: 1, oceanSegments: 64, detail: 0 };
  }
}
