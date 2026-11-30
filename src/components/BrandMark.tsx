import React, { useEffect, useState } from 'react';
import type { BrandingConfig } from '../types';

const trimmedCache = new Map<string, Promise<string>>();

/**
 * Removes transparent borders around a logo so it can be shown as large as the space allows.
 * Many logo PNGs have a lot of empty padding, which otherwise makes the visible logo tiny.
 * Falls back to the original image if anything goes wrong.
 */
export function trimTransparentEdges(src: string): Promise<string> {
  const cached = trimmedCache.get(src);
  if (cached) return cached;
  const result = new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const { naturalWidth: w, naturalHeight: h } = img;
        if (!w || !h || w * h > 16_000_000) return resolve(src);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(src);
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, w, h).data;
        let top = h;
        let left = w;
        let right = -1;
        let bottom = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 10) {
              if (x < left) left = x;
              if (x > right) right = x;
              if (y < top) top = y;
              if (y > bottom) bottom = y;
            }
          }
        }
        if (right < 0) return resolve(src); // fully transparent
        const cw = right - left + 1;
        const ch = bottom - top + 1;
        if (cw * ch > w * h * 0.95) return resolve(src); // nothing worth trimming
        const pad = Math.round(Math.max(cw, ch) * 0.02);
        const out = document.createElement('canvas');
        out.width = cw + pad * 2;
        out.height = ch + pad * 2;
        out.getContext('2d')!.drawImage(canvas, left, top, cw, ch, pad, pad, cw, ch);
        resolve(out.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
  trimmedCache.set(src, result);
  return result;
}

/** The uploaded logo, or the app initials in the brand colour when no logo is set. */
export const BrandMark: React.FC<{ branding: BrandingConfig; size?: 'sm' | 'lg' }> = ({ branding, size = 'sm' }) => {
  const logo = branding.logoDataUrl;
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    if (!logo || size !== 'lg') return;
    let cancelled = false;
    void trimTransparentEdges(logo).then((trimmed) => !cancelled && setDisplay(trimmed));
    return () => {
      cancelled = true;
    };
  }, [logo, size]);

  if (logo) {
    if (size === 'lg') {
      // Keep the logo's own shape: up to 176 px high and the full width of the card.
      return (
        <img
          src={display || logo}
          alt={branding.appName}
          className="h-auto w-auto max-h-44 max-w-full min-h-20 object-contain"
          referrerPolicy="no-referrer"
        />
      );
    }
    return (
      <img src={logo} alt={branding.appName} className="h-8 w-8 rounded-lg object-contain bg-white/5 p-0.5" referrerPolicy="no-referrer" />
    );
  }
  const box = size === 'lg' ? 'h-28 w-28 rounded-3xl' : 'h-8 w-8 rounded-lg';
  return (
    <span
      className={`${box} flex items-center justify-center font-display font-bold ${size === 'lg' ? 'text-4xl' : 'text-sm'}`}
      style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
    >
      {branding.appName.slice(0, 2).toUpperCase()}
    </span>
  );
};
