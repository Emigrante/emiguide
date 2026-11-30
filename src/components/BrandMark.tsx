import React from 'react';
import type { BrandingConfig } from '../types';

/** The uploaded logo, or the app initials in the brand colour when no logo is set. */
export const BrandMark: React.FC<{ branding: BrandingConfig; size?: 'sm' | 'lg' }> = ({ branding, size = 'sm' }) => {
  const box = size === 'lg' ? 'h-20 w-20 rounded-2xl' : 'h-8 w-8 rounded-lg';
  if (branding.logoDataUrl) {
    return (
      <img
        src={branding.logoDataUrl}
        alt={branding.appName}
        className={`${box} object-contain ${size === 'lg' ? 'p-1' : 'bg-white/5 p-0.5'}`}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span
      className={`${box} flex items-center justify-center font-display font-bold ${size === 'lg' ? 'text-2xl' : 'text-sm'}`}
      style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
    >
      {branding.appName.slice(0, 2).toUpperCase()}
    </span>
  );
};
