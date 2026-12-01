import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import type { EmailEvent, EmailSettingsView, EmailTemplate } from '../types';
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_EVENTS,
  EMAIL_MACROS,
  SAMPLE_MACRO_VALUES,
  renderTemplate,
  textToHtml,
  textWithoutLogo,
} from '../utils/emailTemplate';

type EmailForm = Omit<EmailSettingsView, 'hasPassword' | 'maskedPassword'> & { password: string };

interface EmailSettingsPanelProps {
  email: EmailSettingsView | null;
  serverName?: string;
  appName: string;
  /** Logo used for <logo> (e-mail logo or main logo), for the preview. */
  logoDataUrl: string | null;
  onSave: (patch: Partial<EmailForm>) => Promise<boolean>;
  onTest: (body: { settings: Partial<EmailForm>; to: string; event?: EmailEvent }) => Promise<{ ok: boolean; message: string }>;
  notify: (text: string, ok?: boolean) => void;
}

const input =
  'h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none';
const label = 'block text-xs text-slate-400 mb-1';

function formFrom(email: EmailSettingsView | null): EmailForm | null {
  if (!email) return null;
  const { hasPassword: _h, maskedPassword: _m, ...rest } = email;
  return { ...rest, templates: structuredClone(rest.templates), password: '' };
}

export const EmailSettingsPanel: React.FC<EmailSettingsPanelProps> = ({
  email,
  serverName,
  appName,
  logoDataUrl,
  onSave,
  onTest,
  notify,
}) => {
  const [form, setForm] = useState<EmailForm | null>(() => formFrom(email));
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [testTo, setTestTo] = useState('');
  const [activeEvent, setActiveEvent] = useState<EmailEvent>('request_created');
  const subjectRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const lastField = useRef<'subject' | 'body'>('body');

  // Refill after a save (the server returns the stored settings); typing is not overwritten otherwise.
  const savedSignature = JSON.stringify(email ? { ...email, maskedPassword: '' } : null);
  useEffect(() => setForm(formFrom(email)), [savedSignature]); // eslint-disable-line react-hooks/exhaustive-deps

  const template = form?.templates[activeEvent];
  const previewValues = useMemo(
    () => ({
      ...SAMPLE_MACRO_VALUES,
      servernavn: serverName || 'Plex',
      appnavn: appName,
      lenke: form?.publicUrl || SAMPLE_MACRO_VALUES.lenke,
    }),
    [serverName, appName, form?.publicUrl]
  );

  if (!form || !template) return null;

  // Unsaved changes: anything in the form that differs from what the server has stored.
  const { password: typedPassword, ...formRest } = form;
  const { hasPassword: _hp, maskedPassword: _mp, ...savedRest } = email ?? ({} as EmailSettingsView);
  const dirty = typedPassword.trim() !== '' || JSON.stringify(formRest) !== JSON.stringify(savedRest);

  const update = (patch: Partial<EmailForm>) => setForm((f) => (f ? { ...f, ...patch } : f));
  const updateTemplate = (patch: Partial<EmailTemplate>) =>
    setForm((f) => (f ? { ...f, templates: { ...f.templates, [activeEvent]: { ...f.templates[activeEvent], ...patch } } } : f));

  /** Inserts a macro where the cursor was in the subject or body field. */
  const insertMacro = (name: string) => {
    const token = `<${name}>`;
    const el = lastField.current === 'subject' ? subjectRef.current : bodyRef.current;
    const field = lastField.current;
    const current = template[field];
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    updateTemplate({ [field]: current.slice(0, start) + token + current.slice(end) });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const ok = await onSave(form);
      if (ok) notify('E-postinnstillinger lagret.');
    } finally {
      setSaving(false);
    }
  };

  const test = async (event?: EmailEvent) => {
    setTesting(event || 'connection');
    try {
      const res = await onTest({ settings: form, to: testTo, event });
      notify(res.message, res.ok);
    } finally {
      setTesting(null);
    }
  };

  const previewSubject = textWithoutLogo(renderTemplate(template.subject, previewValues)).replace(/\s+/g, ' ');
  // Same HTML as the real e-mail; textToHtml escapes the text, so this is safe to insert.
  const previewHtml = textToHtml(renderTemplate(template.body, previewValues), logoDataUrl || undefined);
  const eventInfo = EMAIL_EVENTS.find((e) => e.id === activeEvent)!;

  return (
    <div className="space-y-6">
      {!email?.enabled && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            E-postvarsler er <strong>slått av</strong>, så det sendes ingen e-post om ønsker. Huk av for <strong>Send e-post</strong> og trykk
            <strong> Lagre e-postinnstillinger</strong>. «Send testepost» virker også uten dette, fordi den bruker det som står i feltene.
          </span>
        </div>
      )}
      {dirty && (
        <div className="rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-2.5 text-xs text-sky-100">
          Du har endringer som ikke er lagret. Varsler bruker bare det som er lagret.
        </div>
      )}

      {/* Server */}
      <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-white">E-postserver (SMTP)</h3>
            <p className="text-xs text-slate-400">
              Brukes til varsel om nye ønsker til administrator, og til godkjent, avslått og tilgjengelig til den som ønsket.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => update({ enabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand-primary)]"
            />
            Send e-post
          </label>
        </div>

        <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B0F17] p-1">
          {(
            [
              ['gmail', 'Gmail'],
              ['smtp', 'Egen SMTP-server'],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => update({ provider: id })}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                form.provider === id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {text}
            </button>
          ))}
        </div>

        {form.provider === 'gmail' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={label}>Gmail-adresse</label>
              <input className={input} type="email" value={form.username} onChange={(e) => update({ username: e.target.value })} placeholder="navn@gmail.com" />
            </div>
            <div>
              <label className={label}>App-passord {email?.hasPassword ? `(${email.maskedPassword})` : ''}</label>
              <input
                className={`${input} font-mono`}
                type="password"
                value={form.password}
                onChange={(e) => update({ password: e.target.value })}
                placeholder={email?.hasPassword ? 'La stå tom for å beholde' : 'abcd efgh ijkl mnop'}
              />
            </div>
            <p className="md:col-span-2 text-xs text-slate-400 leading-relaxed">
              Gmail krever et <span className="text-slate-200">app-passord</span>, ikke det vanlige passordet. Slå på
              totrinnsbekreftelse på Google-kontoen, og lag et app-passord på{' '}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="underline" style={{ color: 'var(--brand-primary)' }}>
                myaccount.google.com/apppasswords
              </a>
              . Serveren <span className="font-mono">smtp.gmail.com:465</span> brukes automatisk.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className={label}>SMTP-server</label>
              <input className={`${input} font-mono`} value={form.host} onChange={(e) => update({ host: e.target.value })} placeholder="smtp.example.com" />
            </div>
            <div>
              <label className={label}>Port</label>
              <input
                className={`${input} font-mono`}
                type="number"
                value={form.port}
                onChange={(e) => update({ port: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={label}>Sikkerhet</label>
              <select
                className={input}
                value={form.security}
                onChange={(e) => {
                  const security = e.target.value as EmailForm['security'];
                  update({ security, port: security === 'ssl' ? 465 : security === 'starttls' ? 587 : 25 });
                }}
              >
                <option value="starttls">STARTTLS (587)</option>
                <option value="ssl">SSL/TLS (465)</option>
                <option value="none">Ingen (25)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={label}>Brukernavn</label>
              <input className={input} value={form.username} onChange={(e) => update({ username: e.target.value })} placeholder="Tom hvis serveren ikke krever innlogging" />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Passord {email?.hasPassword ? `(${email.maskedPassword})` : ''}</label>
              <input
                className={`${input} font-mono`}
                type="password"
                value={form.password}
                onChange={(e) => update({ password: e.target.value })}
                placeholder={email?.hasPassword ? 'La stå tom for å beholde' : ''}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={label}>Avsendernavn</label>
            <input className={input} value={form.fromName} onChange={(e) => update({ fromName: e.target.value })} placeholder={appName} />
          </div>
          <div>
            <label className={label}>Avsenderadresse {form.provider === 'gmail' ? '(valgfri, standard er Gmail-adressen)' : ''}</label>
            <input className={input} type="email" value={form.fromAddress} onChange={(e) => update({ fromAddress: e.target.value })} placeholder="ikke-svar@example.com" />
          </div>
          <div>
            <label className={label}>Administrator-mottakere (kommaseparert)</label>
            <input
              className={input}
              value={form.adminRecipients}
              onChange={(e) => update({ adminRecipients: e.target.value })}
              placeholder="Tom = e-postadressene til alle administratorer"
            />
          </div>
          <div>
            <label className={label}>Adresse til portalen (for lenker i e-post)</label>
            <div className="flex gap-2">
              <input className={`${input} font-mono`} value={form.publicUrl} onChange={(e) => update({ publicUrl: e.target.value })} placeholder="https://media.example.com" />
              <button
                type="button"
                onClick={() => update({ publicUrl: window.location.origin })}
                className="shrink-0 rounded-lg border border-white/[0.12] px-3 text-xs text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                Bruk denne
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 border-t border-white/[0.08] pt-5">
          <div className="flex-1 min-w-[220px]">
            <label className={label}>Send test til</label>
            <input className={input} type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="Tom = din egen adresse" />
          </div>
          <button
            type="button"
            disabled={testing !== null}
            onClick={() => void test()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.12] px-4 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer disabled:opacity-50"
          >
            {testing === 'connection' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            Send testepost
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className="h-10 rounded-lg px-6 text-sm font-semibold cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
          >
            Lagre e-postinnstillinger
          </button>
        </div>
      </div>

      {/* Templates */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {EMAIL_EVENTS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveEvent(ev.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer ${
                  activeEvent === ev.id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                } ${form.templates[ev.id].enabled ? '' : 'line-through decoration-slate-500'}`}
              >
                {ev.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">{eventInfo.recipient}</p>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={template.enabled}
                onChange={(e) => updateTemplate({ enabled: e.target.checked })}
                className="h-4 w-4 accent-[var(--brand-primary)]"
              />
              Send denne e-posten
            </label>
          </div>

          <div>
            <label className={label}>Emne</label>
            <input
              ref={subjectRef}
              className={input}
              value={template.subject}
              onFocus={() => (lastField.current = 'subject')}
              onChange={(e) => updateTemplate({ subject: e.target.value })}
            />
          </div>
          <div>
            <label className={label}>Innhold</label>
            <textarea
              ref={bodyRef}
              rows={12}
              value={template.body}
              onFocus={() => (lastField.current = 'body')}
              onChange={(e) => updateTemplate({ body: e.target.value })}
              className="w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 py-2.5 text-sm text-white font-mono leading-relaxed focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          <div>
            <p className={label}>Forhåndsvisning med eksempeldata</p>
            <div className="rounded-lg border border-white/[0.08] bg-white p-4 text-[#1a1a1a]">
              <p className="border-b border-slate-200 pb-2 text-sm font-semibold">{previewSubject}</p>
              <div className="mt-3" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => updateTemplate({ ...DEFAULT_EMAIL_TEMPLATES[activeEvent] })}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs text-slate-300 hover:bg-white/[0.05] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tilbakestill standard
            </button>
            <button
              type="button"
              disabled={testing !== null}
              onClick={() => void test(activeEvent)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs text-slate-200 hover:bg-white/[0.05] cursor-pointer disabled:opacity-50"
            >
              {testing === activeEvent ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Send test av denne malen
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void save()}
              className="rounded-lg px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              Lagre maler
            </button>
          </div>
        </div>

        {/* Macro reference */}
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4 self-start xl:sticky xl:top-24">
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Makroer</h3>
            <p className="mt-1 text-xs text-slate-400">Klikk for å sette inn der markøren står i emne eller innhold.</p>
          </div>
          <div className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
            {EMAIL_MACROS.map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => insertMacro(m.name)}
                className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-white/[0.05] cursor-pointer"
              >
                <span className="font-mono text-xs" style={{ color: 'var(--brand-primary)' }}>
                  &lt;{m.name}&gt;
                </span>
                <span className="block text-[11px] text-slate-400 leading-snug">{m.description}</span>
              </button>
            ))}
          </div>
          <div className="border-t border-white/[0.08] pt-3 text-[11px] text-slate-400 leading-relaxed space-y-1.5">
            <p className="font-medium text-slate-300">Vis tekst bare når noe finnes</p>
            <p className="font-mono text-slate-300">&lt;hvis:neste_episode&gt;…&lt;/hvis&gt;</p>
            <p>Teksten tas bare med når makroen har en verdi, f.eks. bare når det kommer flere episoder.</p>
            <p className="font-mono text-slate-300">&lt;hvisikke:neste_episode&gt;…&lt;/hvisikke&gt;</p>
            <p>Det motsatte: tas med når makroen er tom.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
