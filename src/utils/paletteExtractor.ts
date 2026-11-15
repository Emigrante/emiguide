import type { BrandPalette } from '../types';

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function getLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

function lightenColor(r: number, g: number, b: number, amount = 24): string {
  return rgbToHex(r + amount, g + amount, b + amount);
}

function ensureReadableOnDark(r: number, g: number, b: number): [number, number, number] {
  let lum = getLuminance(r, g, b);
  let nr = r;
  let ng = g;
  let nb = b;
  let guard = 0;
  // Ensure primary has enough pop on #0B0F17 dark background (luminance >= 0.18)
  while (lum < 0.18 && guard < 12) {
    nr = Math.min(255, nr + 18);
    ng = Math.min(255, ng + 18);
    nb = Math.min(255, nb + 18);
    lum = getLuminance(nr, ng, nb);
    guard++;
  }
  return [nr, ng, nb];
}

export async function extractPaletteFromImageDataUrl(dataUrl: string): Promise<BrandPalette> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map<string, { r: number; g: number; b: number; count: number; score: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 120) continue;

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          // Skip near-pure black and near-pure white
          if (max < 25 || min > 235) continue;

          const sat = getSaturation(r, g, b);
          const qr = Math.floor(r / 24) * 24;
          const qg = Math.floor(g / 24) * 24;
          const qb = Math.floor(b / 24) * 24;
          const key = `${qr}-${qg}-${qb}`;

          const prev = buckets.get(key);
          const weight = 1 + sat * 3.5;
          if (prev) {
            prev.r += r;
            prev.g += g;
            prev.b += b;
            prev.count += 1;
            prev.score += weight;
          } else {
            buckets.set(key, { r, g, b, count: 1, score: weight });
          }
        }

        const sorted = Array.from(buckets.values())
          .map((b) => ({
            r: b.r / b.count,
            g: b.g / b.count,
            b: b.b / b.count,
            score: b.score,
          }))
          .sort((a, b) => b.score - a.score);

        if (sorted.length === 0) {
          resolve({
            primary: '#E5A00D',
            primaryHover: '#F5B526',
            contrast: '#0B0F17',
            accent: '#38BDF8',
            surfaceTint: 'rgba(229, 160, 13, 0.08)',
          });
          return;
        }

        const [pr, pg, pb] = ensureReadableOnDark(sorted[0].r, sorted[0].g, sorted[0].b);
        const primary = rgbToHex(pr, pg, pb);
        const primaryHover = lightenColor(pr, pg, pb, 20);
        const primaryLum = getLuminance(pr, pg, pb);
        const contrast = primaryLum > 0.34 ? '#0B0F17' : '#FFFFFF';

        // Pick a distinct secondary accent color
        const secondaryCandidate =
          sorted.find((c) => {
            const dist = Math.hypot(c.r - sorted[0].r, c.g - sorted[0].g, c.b - sorted[0].b);
            return dist > 75;
          }) || sorted[1] || { r: 56, g: 189, b: 248 };

        const [ar, ag, ab] = ensureReadableOnDark(
          secondaryCandidate.r,
          secondaryCandidate.g,
          secondaryCandidate.b
        );
        const accent = rgbToHex(ar, ag, ab);
        const surfaceTint = `rgba(${Math.round(pr)}, ${Math.round(pg)}, ${Math.round(pb)}, 0.09)`;

        resolve({
          primary,
          primaryHover,
          contrast,
          accent,
          surfaceTint,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to decode uploaded logo image'));
    img.src = dataUrl;
  });
}

export function applyBrandPaletteToDocument(palette: BrandPalette): void {
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', palette.primary);
  root.style.setProperty('--brand-primary-hover', palette.primaryHover);
  root.style.setProperty('--brand-contrast', palette.contrast);
  root.style.setProperty('--brand-accent', palette.accent);
  root.style.setProperty('--brand-surface-tint', palette.surfaceTint);
}
