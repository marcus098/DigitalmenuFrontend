import React, { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { sendContactRequestApi } from '../Utilities/contactApi';
import { trackLead } from '../Utilities/analytics';
import { CONTACT_EMAIL } from './brand';
import { type Lang, useLang } from './lang';

/** Deve coincidere con ContactService.VENUE_TYPES nel backend. */
export const VENUE_TYPES = [
    'Ristorante', 'Pizzeria', 'Bar', 'Pub / Birreria', 'Cocktail bar', 'Trattoria / Osteria',
    'Caffè / Pasticceria', 'Street food', 'Sushi / Etnico', 'Altro',
] as const;

/** Etichette inglesi dei tipi di locale: il valore inviato al backend resta quello italiano. */
const VENUE_TYPES_EN: Record<(typeof VENUE_TYPES)[number], string> = {
    'Ristorante': 'Restaurant', 'Pizzeria': 'Pizzeria', 'Bar': 'Bar / Café', 'Pub / Birreria': 'Pub / Beer hall',
    'Cocktail bar': 'Cocktail bar', 'Trattoria / Osteria': 'Trattoria / Bistro', 'Caffè / Pasticceria': 'Coffee shop / Bakery',
    'Street food': 'Street food', 'Sushi / Etnico': 'Sushi / Ethnic', 'Altro': 'Other',
};

const T = {
    it: {
        name: 'Inserisci il tuo nome', venueName: 'Inserisci il nome del locale', email: "Inserisci l'email", emailBad: 'Email non valida',
        phoneBad: 'Numero non valido', venueType: 'Scegli il tipo di locale', message: 'Scrivi almeno qualche parola (10 caratteri)',
        max: (n: number) => `Massimo ${n} caratteri`, privacy: 'Serve il consenso per poterti ricontattare',
        tooMany: 'Hai inviato troppe richieste. Riprova più tardi.', failed: 'Invio non riuscito. Riprova tra poco.',
        sent: 'Richiesta inviata', thanks: 'Grazie, ti rispondiamo a breve.',
        sentText: "Abbiamo ricevuto il tuo messaggio. Ti scriviamo all'indirizzo che ci hai lasciato (o ti chiamiamo, se hai indicato un numero).",
        another: "Invia un'altra richiesta",
        lName: 'Nome e cognome', lVenue: 'Nome del locale', lEmail: 'Email', lPhone: 'Telefono', optional: '· facoltativo',
        lType: 'Tipo di locale', select: 'Seleziona…', lMessage: 'Messaggio',
        placeholder: 'Raccontaci il locale: quanti tavoli, se fate asporto, che stampanti usate, cosa vorreste migliorare…',
        website: 'Sito web',
        consentA: "Ho letto l'", consentLink: 'informativa sulla privacy',
        consentB: ' e acconsento al trattamento dei miei dati per essere ricontattato.',
        sending: 'Invio in corso…', submit: 'Invia richiesta', orWrite: 'Oppure scrivici a',
    },
    en: {
        name: 'Enter your name', venueName: 'Enter the name of your venue', email: 'Enter your email', emailBad: 'Invalid email',
        phoneBad: 'Invalid number', venueType: 'Choose the type of venue', message: 'Write at least a few words (10 characters)',
        max: (n: number) => `${n} characters max`, privacy: 'We need your consent to get back to you',
        tooMany: 'Too many requests. Please try again later.', failed: 'Sending failed. Please try again shortly.',
        sent: 'Request sent', thanks: 'Thank you, we’ll be in touch soon.',
        sentText: 'We’ve received your message. We’ll write to the address you gave us (or call you, if you left a number).',
        another: 'Send another request',
        lName: 'Full name', lVenue: 'Venue name', lEmail: 'Email', lPhone: 'Phone', optional: '· optional',
        lType: 'Type of venue', select: 'Select…', lMessage: 'Message',
        placeholder: 'Tell us about your venue: how many tables, whether you do takeaway, which printers you use, what you’d like to improve…',
        website: 'Website',
        consentA: 'I have read the ', consentLink: 'privacy policy',
        consentB: ' and agree to my data being processed so you can contact me.',
        sending: 'Sending…', submit: 'Send request', orWrite: 'Or write to us at',
    },
} satisfies Record<Lang, unknown>;

type Fields = {
    name: string;
    venueName: string;
    email: string;
    phone: string;
    venueType: string;
    message: string;
    privacyAccepted: boolean;
    website: string; // honeypot
};

type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = {
    name: '', venueName: '', email: '', phone: '', venueType: '', message: '', privacyAccepted: false, website: '',
};

const EMAIL_RE = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/;
const PHONE_RE = /^[0-9+()./\-\s]{6,30}$/;

function validate(f: Fields, t: (typeof T)[Lang]): Errors {
    const e: Errors = {};
    if (!f.name.trim()) e.name = t.name;
    else if (f.name.trim().length > 100) e.name = t.max(100);
    if (!f.venueName.trim()) e.venueName = t.venueName;
    else if (f.venueName.trim().length > 150) e.venueName = t.max(150);
    if (!f.email.trim()) e.email = t.email;
    else if (!EMAIL_RE.test(f.email.trim()) || f.email.trim().length > 254) e.email = t.emailBad;
    if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) e.phone = t.phoneBad;
    if (!f.venueType) e.venueType = t.venueType;
    if (f.message.trim().length < 10) e.message = t.message;
    else if (f.message.length > 4000) e.message = t.max(4000);
    if (!f.privacyAccepted) e.privacyAccepted = t.privacy;
    return e;
}

const ORDER: (keyof Fields)[] = ['name', 'venueName', 'email', 'phone', 'venueType', 'message', 'privacyAccepted'];

const ContactForm: React.FC<{ inviteCode?: string }> = ({ inviteCode }) => {
    const lang = useLang();
    const t = T[lang];
    const uid = useId();
    const id = (k: string) => `${uid}-${k}`;
    const [fields, setFields] = useState<Fields>(EMPTY);
    const [errors, setErrors] = useState<Errors>({});
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [serverMessage, setServerMessage] = useState('');
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLDivElement>(null);

    const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
        setFields(prev => ({ ...prev, [k]: v }));
        if (errors[k]) setErrors(prev => ({ ...prev, [k]: undefined }));
    };

    const onSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (status === 'sending') return;
        const errs = validate(fields, t);
        setErrors(errs);
        const first = ORDER.find(k => errs[k]);
        if (first) {
            formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
            return;
        }
        setStatus('sending');
        setServerMessage('');
        const rawMsg = fields.message.trim();
        const tagged = lang === 'en' ? `[Sito EN]\n${rawMsg}` : rawMsg;
        const messageWithInvite = inviteCode ? `[Invito Fondatori: ${inviteCode}]\n${tagged}` : tagged;
        const res = await sendContactRequestApi({
            name: fields.name.trim(),
            venueName: fields.venueName.trim(),
            email: fields.email.trim(),
            phone: fields.phone.trim(),
            venueType: fields.venueType,
            message: messageWithInvite,
            privacyAccepted: fields.privacyAccepted,
            website: fields.website,
        });
        if (res.success) {
            setStatus('sent');
            trackLead('contatti');
            setFields(EMPTY);
            requestAnimationFrame(() => successRef.current?.focus());
        } else {
            setStatus('error');
            const fallback = res.status === 429
                ? t.tooMany
                : t.failed;
            // I messaggi del server sono in italiano: sul sito inglese si mostra il nostro
            setServerMessage(lang === 'it' && res.status > 0 && res.message ? res.message : fallback);
        }
    };

    if (status === 'sent') {
        return (
            <div ref={successRef} tabIndex={-1} role="status" className="border border-[var(--ink)] p-6 sm:p-8">
                <div className="label flex items-center gap-2"><span className="inline-block h-[6px] w-[6px] bg-[var(--accent)]" aria-hidden="true" />{t.sent}</div>
                <p className="text-[26px] font-semibold tracking-[-0.03em] leading-tight mt-3">{t.thanks}</p>
                <p className="mt-3 text-[var(--ink-2)]">{t.sentText}</p>
                <button type="button" className="btn btn-line mt-6" onClick={() => setStatus('idle')}>
                    {t.another}
                </button>
            </div>
        );
    }

    const label = 'f-label';
    const errText = 'mt-1.5 text-[13px] text-[var(--accent-text)]';
    const describedBy = (k: keyof Fields) => (errors[k] ? id(`${k}-err`) : undefined);

    return (
        <form ref={formRef} onSubmit={onSubmit} noValidate className="relative grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-6">
            <div>
                <label htmlFor={id('name')} className={label}>{t.lName}</label>
                <input id={id('name')} className="field" autoComplete="name" value={fields.name}
                       onChange={e => set('name', e.target.value)} maxLength={100}
                       aria-invalid={!!errors.name} aria-describedby={describedBy('name')} />
                {errors.name && <p id={id('name-err')} className={errText}>{errors.name}</p>}
            </div>
            <div>
                <label htmlFor={id('venueName')} className={label}>{t.lVenue}</label>
                <input id={id('venueName')} className="field" autoComplete="organization" value={fields.venueName}
                       onChange={e => set('venueName', e.target.value)} maxLength={150}
                       aria-invalid={!!errors.venueName} aria-describedby={describedBy('venueName')} />
                {errors.venueName && <p id={id('venueName-err')} className={errText}>{errors.venueName}</p>}
            </div>
            <div>
                <label htmlFor={id('email')} className={label}>{t.lEmail}</label>
                <input id={id('email')} type="email" inputMode="email" className="field" autoComplete="email" value={fields.email}
                       onChange={e => set('email', e.target.value)} maxLength={254}
                       aria-invalid={!!errors.email} aria-describedby={describedBy('email')} />
                {errors.email && <p id={id('email-err')} className={errText}>{errors.email}</p>}
            </div>
            <div>
                <label htmlFor={id('phone')} className={label}>
                    {t.lPhone} <span className="normal-case tracking-normal text-[var(--muted)]">{t.optional}</span>
                </label>
                <input id={id('phone')} type="tel" inputMode="tel" className="field" autoComplete="tel" value={fields.phone}
                       onChange={e => set('phone', e.target.value)} maxLength={30}
                       aria-invalid={!!errors.phone} aria-describedby={describedBy('phone')} />
                {errors.phone && <p id={id('phone-err')} className={errText}>{errors.phone}</p>}
            </div>
            <div className="sm:col-span-2">
                <label htmlFor={id('venueType')} className={label}>{t.lType}</label>
                <select id={id('venueType')} className="field"
                        value={fields.venueType} onChange={e => set('venueType', e.target.value)}
                        aria-invalid={!!errors.venueType} aria-describedby={describedBy('venueType')}>
                    <option value="" disabled>{t.select}</option>
                    {VENUE_TYPES.map(v => <option key={v} value={v}>{lang === 'en' ? VENUE_TYPES_EN[v] : v}</option>)}
                </select>
                {errors.venueType && <p id={id('venueType-err')} className={errText}>{errors.venueType}</p>}
            </div>
            <div className="sm:col-span-2">
                <label htmlFor={id('message')} className={label}>{t.lMessage}</label>
                <textarea id={id('message')} className="field min-h-[140px] resize-y" value={fields.message}
                          onChange={e => set('message', e.target.value)} maxLength={4000}
                          placeholder={t.placeholder}
                          aria-invalid={!!errors.message} aria-describedby={describedBy('message')} />
                {errors.message && <p id={id('message-err')} className={errText}>{errors.message}</p>}
            </div>

            {/* Honeypot: nascosto a utenti e screen reader */}
            <div className="hp" aria-hidden="true">
                <label htmlFor={id('website')}>{t.website}</label>
                <input id={id('website')} tabIndex={-1} autoComplete="off" value={fields.website}
                       onChange={e => set('website', e.target.value)} />
            </div>

            <div className="sm:col-span-2">
                <div className="flex items-start gap-3">
                    <input id={id('privacyAccepted')} type="checkbox" checked={fields.privacyAccepted}
                           onChange={e => set('privacyAccepted', e.target.checked)}
                           className="check mt-[2px]"
                           aria-invalid={!!errors.privacyAccepted} aria-describedby={describedBy('privacyAccepted')} />
                    <label htmlFor={id('privacyAccepted')} className="text-[14px] leading-snug text-[var(--ink-2)]">
                        {t.consentA}<Link to={lang === 'en' ? '/en/privacy' : '/privacy'} target="_blank" className="link-u">{t.consentLink}</Link>{t.consentB}
                    </label>
                </div>
                {errors.privacyAccepted && <p id={id('privacyAccepted-err')} className={errText}>{errors.privacyAccepted}</p>}
            </div>

            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4">
                <button type="submit" className="btn btn-ink disabled:opacity-60" disabled={status === 'sending'}>
                    {status === 'sending' ? t.sending : t.submit}
                    <span className="arr" aria-hidden="true">→</span>
                </button>
                <p className="text-[13px] text-[var(--muted)]">
                    {t.orWrite} <a href={`mailto:${CONTACT_EMAIL}`} className="link-u">{CONTACT_EMAIL}</a>
                </p>
            </div>

            <div aria-live="polite" className="sm:col-span-2 empty:hidden">
                {status === 'error' && (
                    <p className="border-l-2 border-[var(--accent)] bg-[var(--bg-2)] px-4 py-3 text-[14px]">
                        {serverMessage}
                    </p>
                )}
            </div>
        </form>
    );
};

export default ContactForm;
