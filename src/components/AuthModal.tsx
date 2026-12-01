import React, { useEffect, useState } from 'react';
import { ExternalLink, Shield, User as UserIcon, X } from 'lucide-react';
import type { BrandingConfig, LanguageCode, UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { BrandMark, usesDefaultLogo } from './BrandMark';

interface AuthModalProps {
  t: TranslationDict;
  /** Language in use; on a fresh install it becomes the system language when the first admin signs in. */
  language: LanguageCode;
  branding: BrandingConfig;
  currentUser: UserAccount | null;
  ownerClaimed: boolean;
  hasDemoUsers: boolean;
  onClose: () => void;
  onDemoLogin: (role: 'admin' | 'user') => Promise<void>;
  onPlexAuthSuccess: (sessionId: string, user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  t,
  language,
  branding,
  currentUser,
  ownerClaimed,
  hasDemoUsers,
  onClose,
  onDemoLogin,
  onPlexAuthSuccess,
}) => {
  const [pinId, setPinId] = useState<number | null>(null);
  const [polling, setPolling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!pinId || !polling) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/auth/plex/pin/${pinId}?lang=${encodeURIComponent(language)}`);
        const data = (await res.json()) as {
          authenticated?: boolean;
          sessionId?: string;
          user?: UserAccount;
          error?: string;
          code?: string;
        };
        if (data.error) {
          setErrorMsg(data.code === 'no_server_access' ? t.noServerAccess : data.error);
          setPolling(false);
          return;
        }
        if (data.authenticated && data.sessionId && data.user) {
          setPolling(false);
          onPlexAuthSuccess(data.sessionId, data.user);
          onClose();
        }
      } catch {
        // Retry on next interval
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [pinId, polling, language, t, onPlexAuthSuccess, onClose]);

  const handleStartPlexPin = async () => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/auth/plex/pin', { method: 'POST' });
      const data = (await res.json()) as { pinId?: number; authUrl?: string; error?: string };
      if (!res.ok || !data.pinId || !data.authUrl) {
        throw new Error(data.error || 'Could not initiate Plex auth');
      }
      setPinId(data.pinId);
      setPolling(true);
      window.open(data.authUrl, 'plex_oauth', 'width=640,height=720');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Plex auth failed');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#131924] p-6 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeModal}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <BrandMark branding={branding} size="lg" />
          <div>
            {!usesDefaultLogo(branding) && (
              <p className="font-display text-xl font-bold text-white">{branding.appName}</p>
            )}
            <h2 className="mt-0.5 text-sm text-slate-400">{t.plexAuthTitle}</h2>
          </div>
        </div>

        {!ownerClaimed && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-xs text-amber-100 leading-relaxed">
            {t.firstSetupAuthNotice.split('{admin}')[0]}
            <span className="font-semibold text-white">{t.roleAdmin}</span>
            {t.firstSetupAuthNotice.split('{admin}')[1]}
          </div>
        )}

        <p className="text-xs text-slate-300 leading-relaxed">{t.plexAuthDescription}</p>

        {errorMsg && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleStartPlexPin}
          className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
        >
          <ExternalLink className="h-4 w-4" />
          <span>{polling ? t.waitingForPlex : t.openPlexAuth}</span>
        </button>

        {hasDemoUsers && (
          <div className="border-t border-white/[0.08] pt-4 space-y-2.5">
            <p className="text-xs font-medium text-slate-400">{t.switchRoleDemo}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={async () => {
                  await onDemoLogin('admin');
                  onClose();
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  currentUser?.role === 'admin'
                    ? 'border-[var(--brand-primary)] bg-white/[0.06] text-white'
                    : 'border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-white/25'
                }`}
              >
                <Shield className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
                <span>{t.roleAdmin}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDemoLogin('user');
                  onClose();
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  currentUser?.role === 'user'
                    ? 'border-[var(--brand-primary)] bg-white/[0.06] text-white'
                    : 'border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-white/25'
                }`}
              >
                <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                <span>{t.roleUser}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
