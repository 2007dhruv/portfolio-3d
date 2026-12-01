import * as THREE from 'three';

const artworkCache = new Map();
const textureCache = new Map();

/**
 * Draws bespoke editorial / product showcase artwork onto a 1024x640 canvas
 * for a given project and variant ('hero' or 'detail').
 */
export function renderProjectCanvas(project, variant = 'hero') {
  const key = `${project.id}-${variant}`;
  if (artworkCache.has(key)) {
    return artworkCache.get(key);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const [bgDark, midColor, accent, lightText] = project.palette;

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  if (variant === 'detail') {
    grad.addColorStop(0, '#070b14');
    grad.addColorStop(0.55, bgDark);
    grad.addColorStop(1, midColor);
  } else {
    grad.addColorStop(0, bgDark);
    grad.addColorStop(0.5, midColor);
    grad.addColorStop(1, '#020611');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle ambient glow
  const radial = ctx.createRadialGradient(
    variant === 'hero' ? 680 : 320,
    variant === 'hero' ? 300 : 340,
    40,
    variant === 'hero' ? 680 : 320,
    variant === 'hero' ? 300 : 340,
    460
  );
  radial.addColorStop(0, hexAlpha(accent, 0.45));
  radial.addColorStop(0.5, hexAlpha(midColor, 0.22));
  radial.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Theme-specific visual centerpiece
  drawThemeGraphic(ctx, project, variant);

  // Top micro navigation bar inside mockup
  ctx.fillStyle = hexAlpha(lightText, 0.88);
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(project.title.toUpperCase(), 48, 54);

  ctx.fillStyle = hexAlpha(lightText, 0.55);
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(project.year, canvas.width - 96, 54);

  // Pill badge
  const pillText = variant === 'hero' ? project.category : `${project.client} • Case Study`;
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  const pillWidth = ctx.measureText(pillText).width + 32;
  roundRect(ctx, 48, 86, pillWidth, 32, 16);
  ctx.fillStyle = hexAlpha(accent, 0.18);
  ctx.fill();
  ctx.strokeStyle = hexAlpha(accent, 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = lightText;
  ctx.fillText(pillText, 64, 107);

  if (variant === 'hero') {
    // Bold headline
    ctx.fillStyle = lightText;
    ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
    wrapText(ctx, project.headline, 48, 225, 520, 62);

    ctx.fillStyle = hexAlpha(lightText, 0.72);
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    wrapText(ctx, project.subheadline, 48, 415, 480, 32);

    // Bottom CTA pill
    roundRect(ctx, 48, 525, 190, 46, 23);
    ctx.fillStyle = lightText;
    ctx.fill();
    ctx.fillStyle = '#050811';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Explore Project →', 72, 554);
  } else {
    // Detail variant: split UI + stats cards
    ctx.fillStyle = lightText;
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    wrapText(ctx, project.title, 48, 195, 460, 52);

    ctx.fillStyle = hexAlpha(lightText, 0.75);
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    wrapText(ctx, project.description, 48, 260, 450, 30, 4);

    // Stats cards on right side
    project.stats.forEach((stat, idx) => {
      const y = 145 + idx * 142;
      roundRect(ctx, 570, y, 390, 118, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill();
      ctx.strokeStyle = hexAlpha(accent, 0.35);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(stat.value, 602, y + 62);

      ctx.fillStyle = hexAlpha(lightText, 0.65);
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(stat.label.toUpperCase(), 602, y + 92);
    });
  }

  // Subtle glass border
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  artworkCache.set(key, canvas);
  return canvas;
}

export function getProjectTexture(project, variant = 'hero') {
  const key = `${project.id}-${variant}`;
  if (textureCache.has(key)) {
    return textureCache.get(key);
  }
  const canvas = renderProjectCanvas(project, variant);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  textureCache.set(key, texture);
  return texture;
}

export function getProjectDataUrl(project, variant = 'hero') {
  if (project.imageUrl && variant === 'hero') {
    return project.imageUrl;
  }
  return renderProjectCanvas(project, variant).toDataURL('image/png');
}

function drawThemeGraphic(ctx, project, variant) {
  const [, midColor, accent, lightText] = project.palette;
  ctx.save();

  switch (project.theme) {
    case 'ocean-arch': {
      // Glowing portal arch + sailboat silhouette
      const cx = variant === 'hero' ? 760 : 770;
      const cy = 330;
      for (let r = 210; r >= 90; r -= 24) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = hexAlpha(accent, 0.14 + (210 - r) * 0.0025);
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      // Horizon water lines
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 220, 410 + i * 18);
        ctx.bezierCurveTo(cx - 80, 396 + i * 18, cx + 80, 424 + i * 18, cx + 220, 410 + i * 18);
        ctx.strokeStyle = hexAlpha(lightText, 0.16 - i * 0.015);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Minimal sail triangle
      ctx.beginPath();
      ctx.moveTo(cx - 10, 405);
      ctx.lineTo(cx - 10, 215);
      ctx.lineTo(cx + 85, 395);
      ctx.closePath();
      ctx.fillStyle = hexAlpha(lightText, 0.85);
      ctx.fill();
      break;
    }

    case 'orbital-ring': {
      // 3D metallic orange torus rings
      const cx = variant === 'hero' ? 770 : 740;
      const cy = 330;
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 175 - i * 20, 88 - i * 9, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? accent : hexAlpha(lightText, 0.5);
        ctx.lineWidth = 14 - i * 2;
        ctx.stroke();
      }
      break;
    }

    case 'kinetic-wave': {
      // Neon teal soundwave ribbons
      for (let w = 0; w < 5; w++) {
        ctx.beginPath();
        for (let x = 0; x <= 1024; x += 16) {
          const y =
            350 +
            Math.sin(x * 0.012 + w * 0.9) * (65 + w * 14) +
            Math.cos(x * 0.025 - w) * 28;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexAlpha(w % 2 === 0 ? accent : lightText, 0.35);
        ctx.lineWidth = 4 + w;
        ctx.stroke();
      }
      break;
    }

    case 'prism-cards': {
      // Layered translucent glass cards
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(710 + i * 26, 260 + i * 24);
        ctx.rotate(-0.14 + i * 0.08);
        roundRect(ctx, -120, -140, 240, 280, 22);
        ctx.fillStyle = hexAlpha(i % 2 === 0 ? accent : midColor, 0.25);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(lightText, 0.35);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'synth-spectrum': {
      // Frequency bars + glowing synth circle
      for (let i = 0; i < 28; i++) {
        const h = 40 + Math.abs(Math.sin(i * 0.45)) * 220;
        const x = 540 + i * 16;
        roundRect(ctx, x, 480 - h, 8, h, 4);
        ctx.fillStyle = hexAlpha(accent, 0.25 + (i % 3) * 0.15);
        ctx.fill();
      }
      break;
    }

    default: {
      // Clean geometric grid + glowing spheres
      ctx.strokeStyle = hexAlpha(lightText, 0.07);
      ctx.lineWidth = 1;
      for (let x = 520; x < 1024; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 640);
        ctx.stroke();
      }
      for (let y = 0; y < 640; y += 48) {
        ctx.beginPath();
        ctx.moveTo(520, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(790, 320, 145, 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(accent, 0.22);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(840, 260, 75, 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(lightText, 0.18);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[n] + ' ';
      y += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) {
        break;
      }
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, y);
  }
}

function hexAlpha(hex, alpha) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
