import React, { useEffect, useState } from 'react';
import type { BrandingConfig } from '../types';
import { trimTransparentEdges } from './BrandMark';

export const DEFAULT_WATERMARK = { enabled: true, opacity: 6 };

/**
 * The logo as a faint watermark, fixed in the middle of the screen on every page.
 * It sits above the page content (cards have solid backgrounds that would hide it otherwise),
 * below the top menu and dialogs, and never catches clicks.
 */
export const Watermark: React.FC<{ branding: BrandingConfig }> = ({ branding }) => {
  const logo = branding.logoDataUrl;
  const { enabled, opacity } = branding.watermark ?? DEFAULT_WATERMARK;
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!logo || !enabled) return;
    let cancelled = false;
    void trimTransparentEdges(logo).then((trimmed) => !cancelled && setSrc(trimmed));
    return () => {
      cancelled = true;
    };
  }, [logo, enabled]);

  if (!logo || !enabled || !src) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[35] flex items-center justify-center p-8">
      <img
        src={src}
        alt=""
        className="max-h-[55vh] w-[min(70vw,900px)] object-contain select-none"
        style={{ opacity: Math.min(30, Math.max(1, opacity)) / 100 }}
        draggable={false}
      />
    </div>
  );
};
