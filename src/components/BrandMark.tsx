import React, { useEffect, useState } from 'react';
import type { BrandingConfig } from '../types';
import defaultLogo from '../assets/images/plexguide-logo.png';
import defaultIcon from '../assets/images/plexguide-icon.png';

/** The PlexGuide logo shown until the admin uploads their own (wide banner with the name). */
export const DEFAULT_LOGO = defaultLogo;
/** The square PlexGuide icon: used where only a small square fits, and as the default browser tab icon. */
export const DEFAULT_ICON = defaultIcon;

/** The logo to show: the uploaded one, or the built-in PlexGuide logo. */
export function logoFor(branding: BrandingConfig, shape: 'wide' | 'square' = 'wide'): string {
  return branding.logoDataUrl || (shape === 'square' ? DEFAULT_ICON : DEFAULT_LOGO);
}

/** True while no own logo is uploaded; the built-in logo already shows the name "PlexGuide". */
export function usesDefaultLogo(branding: BrandingConfig): boolean {
  return !branding.logoDataUrl;
}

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

/** The uploaded logo, or the built-in PlexGuide logo (the square icon in small spots) when none is set. */
export const BrandMark: React.FC<{ branding: BrandingConfig; size?: 'sm' | 'lg' }> = ({ branding, size = 'sm' }) => {
  const logo = logoFor(branding, size === 'sm' ? 'square' : 'wide');
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    if (size !== 'lg') return;
    let cancelled = false;
    void trimTransparentEdges(logo).then((trimmed) => !cancelled && setDisplay(trimmed));
    return () => {
      cancelled = true;
    };
  }, [logo, size]);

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
    <img
      src={logo}
      alt={branding.appName}
      className={`h-8 w-8 rounded-lg object-contain ${usesDefaultLogo(branding) ? '' : 'bg-white/5 p-0.5'}`}
      referrerPolicy="no-referrer"
    />
  );
};
