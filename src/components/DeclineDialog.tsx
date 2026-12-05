import React from 'react';
import { XCircle } from 'lucide-react';
import type { MediaRequest } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { ReasonDialog } from './ReasonDialog';

/**
 * Asks the admin to confirm declining a wish, with an optional reason that the user sees on the wish,
 * in the notification and in the e-mail.
 */
export const DeclineDialog: React.FC<{
  request: MediaRequest;
  t: TranslationDict;
  onCancel: () => void;
  onDecline: (reason: string) => Promise<void>;
}> = ({ request, t, onCancel, onDecline }) => (
  <ReasonDialog
    title={t.declineTitle}
    subtitle={`${request.mediaTitle}${request.year ? ` (${request.year})` : ''} · ${request.username}`}
    label={t.declineReasonLabel}
    placeholder={t.declineReasonPlaceholder}
    help={t.declineReasonHelp}
    cancelLabel={t.cancelButton}
    closeLabel={t.closeModal}
    onCancel={onCancel}
    actions={[{ label: t.declineConfirm, tone: 'danger', icon: <XCircle className="h-3.5 w-3.5" />, onClick: onDecline }]}
  />
);
