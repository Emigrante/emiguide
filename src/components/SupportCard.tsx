import React from 'react';
import { Coffee, ExternalLink } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';

export const BUY_ME_A_COFFEE_URL = 'https://www.buymeacoffee.com/emiman';

interface SupportCardProps {
  t: TranslationDict;
  /** 'card' fits a sidebar column; 'banner' is a full-width strip. */
  variant?: 'card' | 'banner';
}

/** "Buy me a coffee" call to action, in Buy Me a Coffee's own yellow so it is easy to recognise. */
export const SupportCard: React.FC<SupportCardProps> = ({ t, variant = 'card' }) => {
  const button = (
    <a
      href={BUY_ME_A_COFFEE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#FFDD00] px-4 text-sm font-semibold text-black hover:bg-[#FFE740] transition-colors whitespace-nowrap shrink-0"
    >
      <Coffee className="h-4 w-4" />
      <span>{t.supportButton}</span>
      <ExternalLink className="h-3.5 w-3.5 opacity-60" />
    </a>
  );

  const icon = (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFDD00]/15">
      <Coffee className="h-5 w-5 text-[#FFDD00]" />
    </div>
  );

  if (variant === 'banner') {
    return (
      <div className="rounded-xl border border-[#FFDD00]/30 bg-[#FFDD00]/[0.06] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {icon}
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-white">{t.supportTitle}</p>
            <p className="text-xs text-slate-300 leading-relaxed">{t.supportText}</p>
          </div>
        </div>
        {button}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#FFDD00]/30 bg-[#FFDD00]/[0.06] p-4 space-y-3">
      <div className="flex items-start gap-3">
        {icon}
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-white">{t.supportTitle}</p>
          <p className="text-xs text-slate-300 leading-relaxed">{t.supportText}</p>
        </div>
      </div>
      <div className="[&>a]:w-full">{button}</div>
    </div>
  );
};
