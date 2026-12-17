import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import './landing.css';
import { AI_NAME, BRAND_NAME, COMPANY_LEGAL, COMPANY_NAME, CONTACT_EMAIL } from './brand';
import { Wordmark } from './BrandMark';
import ContactForm from './ContactForm';
import { openFounderInviteApi } from '../Utilities/contactApi';

// Pagina del QR sul volantino "Programma Fondatori". Stessa grafica del sito vetrina (landing.css),
// ma con il tono di un invito: chi siamo, cosa offriamo, cosa chiediamo, come si parte.
// Prezzi allineati alla sezione #prezzi della pagina principale (Pricing.tsx).

const GIVE = [
    ['Sei mesi di tutto DineUp', `Sala, ordini dal tavolo, cassa, prenotazioni, asporto, consegne, tessere fedeltà e ${AI_NAME}. Nessun modulo bloccato.`],
    ['Il menù lo carichiamo noi', 'Ci mandi le foto del menù o il PDF: inseriamo piatti, varianti, allergeni e traduzioni, e ti prepariamo i QR per i tavoli.'],
    ['Un numero da chiamare', 'Il primo servizio lo seguiamo con te, e per tutti i sei mesi parli con noi direttamente, non con un call center.'],
] as const;

const ASK = [
    'Due minuti ogni due settimane per dirci cosa funziona e cosa no.',
    'Alla fine, due righe sincere su com’è andata.',
    'Il permesso di dire che il tuo locale usa DineUp.',
] as const;

const STEPS = [
    ['Passiamo da te', 'Venti minuti nel locale, all’ora che preferisci, anche a cucina chiusa. Ti facciamo vedere tutto sul tuo telefono.'],
    ['Ci mandi il menù', 'Foto, PDF o il menù cartaceo: lo carichiamo noi e te lo facciamo controllare.'],
    ['Primo servizio', 'QR sui tavoli, stampante collegata, camerieri con l’app. Il primo ordine parte dal tavolo.'],
    ['Fra sei mesi decidi tu', 'Nessun rinnovo automatico e nessuna carta da lasciare oggi. Se vuoi restare, scegli cosa tenere.'],
] as const;

const LISTINO: [string, string, string][] = [
    ['Base', 'menù digitale con QR e sito del locale', '5 €'],
    ['Fedeltà', 'tessere a punti per i clienti abituali', '15 €'],
    ['Online', 'prenotazioni, asporto e consegne', '19 €'],
    ['Sala', 'ordini dal tavolo, camerieri, cucina e cassa', '39 €'],
    ['Completo', `tutto quanto, con ${AI_NAME}`, '70 €'],
];

const MiniHeader: React.FC<{ code?: string }> = ({ code }) => (
    <header className="border-b border-[var(--rule)] bg-[var(--cream)]">
        <div className="wrap flex h-16 items-center justify-between gap-4">
            <Link to="/" aria-label={`${BRAND_NAME}, vai al sito`}><Wordmark size={26} /></Link>
            {code
                ? <span className="label tnum">Invito {code}</span>
                : <Link to="/" className="link-u text-[15px] font-semibold">Il sito</Link>}
        </div>
    </header>
);

const FounderInvitePage: React.FC = () => {
    const { code } = useParams<{ code: string }>();
    const [status, setStatus] = useState<'loading' | 'valid' | 'invalid'>('loading');
    const [verifiedCode, setVerifiedCode] = useState('');

    // Pagina riservata: non indicizzabile dai motori di ricerca
    useEffect(() => {
        const prevTitle = document.title;
        document.title = `${BRAND_NAME} — Invito Programma Fondatori`;
        let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
        const created = !robots;
        const prevContent = robots?.getAttribute('content') ?? null;
        if (!robots) {
            robots = document.createElement('meta');
            robots.name = 'robots';
            document.head.appendChild(robots);
        }
        robots.content = 'noindex, nofollow';
        return () => {
            document.title = prevTitle;
            if (created) robots?.remove();
            else if (robots && prevContent !== null) robots.content = prevContent;
        };
    }, []);

    useEffect(() => {
        const trimmed = (code || '').trim();
        if (!trimmed) {
            setStatus('invalid');
            return;
        }
        let cancelled = false;
        setStatus('loading');
        openFounderInviteApi(trimmed).then(res => {
            if (cancelled) return;
            if (res.success && res.data?.valid) {
                setVerifiedCode(res.data.code || trimmed.toUpperCase());
                setStatus('valid');
            } else {
                setStatus('invalid');
            }
        });
        return () => { cancelled = true; };
    }, [code]);

    if (status === 'loading') {
        return (
            <div className="lp flex min-h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--ink)] border-t-transparent" aria-label="Caricamento invito" />
            </div>
        );
    }

    if (status === 'invalid') {
        return (
            <div className="lp flex min-h-screen flex-col">
                <MiniHeader />
                <main className="wrap flex flex-1 items-center py-20">
                    <div className="max-w-[560px]">
                        <p className="eyebrow">Programma Fondatori</p>
                        <h1 className="h2 mt-5">Questo invito non è valido.</h1>
                        <p className="lead mt-5">
                            Forse il QR si è rovinato, oppure i posti del programma sono finiti. Puoi comunque
                            scoprire {BRAND_NAME} sul sito, o scriverci: ti rispondiamo noi, non un bot.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/" className="btn btn-orange">Vai al sito <ArrowRight size={18} className="arr" aria-hidden="true" /></Link>
                            <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-line">{CONTACT_EMAIL}</a>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="lp flex min-h-screen flex-col">
            <MiniHeader code={verifiedCode} />

            <main className="flex-1">
                {/* ── Apertura ─────────────────────────────────────────── */}
                <section className="on-night relative overflow-hidden" aria-labelledby="invito-title">
                    <img src="/landing/sala.webp" alt="" aria-hidden="true"
                         className="absolute inset-0 h-full w-full object-cover opacity-35" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--night)] via-[rgba(22,17,14,.88)] to-[rgba(22,17,14,.35)]" aria-hidden="true" />
                    <div className="wrap relative py-16 sm:py-24">
                        <p className="eyebrow on-dark">Programma Fondatori · Brescia e provincia</p>
                        <h1 id="invito-title" className="display mt-5 max-w-[860px] text-[clamp(40px,9vw,52px)] sm:text-[68px] lg:text-[80px]">
                            Sei mesi di {BRAND_NAME}.<br />
                            <span className="text-[var(--orange)]">Nel tuo locale, gratis.</span>
                        </h1>
                        <p className="mt-6 max-w-[600px] text-[17px] leading-[1.6] text-[rgba(251,247,243,.86)] sm:text-[19px]">
                            Hai inquadrato il nostro volantino. Siamo {COMPANY_NAME}, di Brescia: cerchiamo quindici locali
                            che usino {BRAND_NAME} per sei mesi in servizio vero, e ci dicano senza giri di parole cosa
                            va migliorato.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <a href="#aderisci" className="btn btn-orange">
                                Fissiamo la demo <ArrowRight size={18} className="arr" aria-hidden="true" />
                            </a>
                            <Link to="/" className="btn btn-glass">Com’è fatto {BRAND_NAME}</Link>
                        </div>
                        <dl className="hero-facts mt-14 grid grid-cols-2 gap-x-6 gap-y-4 pt-5 md:grid-cols-4">
                            {[
                                ['Posti', '15 locali'],
                                ['Durata', '6 mesi'],
                                ['Costo', '0 €'],
                                ['Per iniziare', '20 minuti'],
                            ].map(([k, v]) => (
                                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* ── Lo scambio ───────────────────────────────────────── */}
                <section aria-labelledby="scambio-title">
                    <div className="wrap py-20 sm:py-28">
                        <p className="eyebrow">L’accordo</p>
                        <h2 id="scambio-title" className="h2 mt-5 max-w-[760px]">Uno scambio semplice, scritto chiaro.</h2>
                        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
                            <div className="lg:col-span-7">
                                <p className="label">Noi ti diamo</p>
                                <ol className="mt-4 border-t border-[var(--rule-2)]">
                                    {GIVE.map(([t, d], i) => (
                                        <li key={t} className="grid grid-cols-[44px_1fr] gap-x-3 border-b border-[var(--rule-2)] py-6">
                                            <span className="text-[28px] font-black leading-none text-[var(--orange-text)] tnum" style={{ fontFamily: 'var(--f-display)' }}>
                                                {String(i + 1).padStart(2, '0')}
                                            </span>
                                            <div>
                                                <p className="feat-t">{t}</p>
                                                <p className="mt-1.5 max-w-[520px] text-[16px] text-[var(--ink-2)]">{d}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                            <div className="lg:col-span-4 lg:col-start-9">
                                <div className="rounded-[24px] bg-[var(--cream-2)] p-7">
                                    <p className="label">Tu ci dai</p>
                                    <ul className="mt-4 grid gap-4">
                                        {ASK.map(a => (
                                            <li key={a} className="flex gap-3 text-[16px] leading-snug">
                                                <span className="mt-[9px] h-[7px] w-[7px] flex-none rounded-full bg-[var(--orange)]" aria-hidden="true" />
                                                <span>{a}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="mt-6 border-t border-[var(--rule-2)] pt-5 text-[14.5px] text-[var(--ink-2)]">
                                        Nessun impegno e nessuna carta di credito.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Come si parte ────────────────────────────────────── */}
                <section aria-labelledby="passi-title" className="bg-[var(--cream-2)]">
                    <div className="wrap py-20 sm:py-28">
                        <p className="eyebrow">Come si parte</p>
                        <h2 id="passi-title" className="h2 mt-5">Dal volantino al primo ordine.</h2>
                        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                            {STEPS.map(([t, d], i) => (
                                <li key={t} className="border-t-2 border-[var(--ink)] pt-5">
                                    <span className="label tnum">Passo {i + 1}</span>
                                    <p className="feat-t mt-2 text-[21px]">{t}</p>
                                    <p className="mt-2 text-[15.5px] text-[var(--ink-2)]">{d}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* ── Dopo i sei mesi: listino impaginato come un menù ── */}
                <section aria-labelledby="dopo-title">
                    <div className="wrap py-20 sm:py-28">
                        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
                            <div className="lg:col-span-5">
                                <p className="eyebrow">Dopo i sei mesi</p>
                                <h2 id="dopo-title" className="h2 mt-5">Il conto, senza sorprese.</h2>
                                <p className="lead mt-5 max-w-[440px]">
                                    Se {BRAND_NAME} ti è servito, tieni solo quello che usi. Prezzi al mese, IVA esclusa,
                                    e nessuna percentuale sui tuoi incassi.
                                </p>
                            </div>
                            <div className="lg:col-span-6 lg:col-start-7">
                                <div className="listino rounded-[24px] bg-[var(--paper)] p-7 sm:p-9 shadow-[0_30px_60px_-34px_rgba(42,31,24,.4)]">
                                    <p className="text-center font-black tracking-[0.18em] text-[13px] uppercase text-[var(--muted)]" style={{ fontFamily: 'var(--f-display)' }}>
                                        Listino
                                    </p>
                                    <ul className="mt-6 grid gap-5">
                                        {LISTINO.map(([name, desc, price]) => (
                                            <li key={name}>
                                                <div className="listino-row">
                                                    <span className="feat-t text-[20px]">{name}</span>
                                                    <span className="listino-dots" aria-hidden="true" />
                                                    <span className="feat-t text-[20px] tnum">{price}</span>
                                                </div>
                                                <p className="mt-0.5 text-[14.5px] italic text-[var(--ink-2)]">{desc}</p>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="mt-7 border-t border-dashed border-[var(--rule-2)] pt-5 text-[13.5px] text-[var(--muted)]">
                                        Ogni modulo comprende la Base. Più locali o esigenze particolari?{' '}
                                        <a href="#aderisci" className="link-u font-semibold text-[var(--ink)]">Parliamone</a>.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Adesione ─────────────────────────────────────────── */}
                <section id="aderisci" aria-labelledby="aderisci-title" className="bg-[var(--cream-2)]">
                    <div className="wrap py-20 sm:py-28">
                        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
                            <div className="lg:col-span-5">
                                <p className="eyebrow">Passiamo da te</p>
                                <h2 id="aderisci-title" className="h2 mt-5">Venti minuti, nel tuo locale.</h2>
                                <p className="lead mt-5 max-w-[440px]">
                                    Lasciaci il nome del locale e un numero. Ti chiamiamo per trovare un’ora comoda,
                                    anche fuori dal servizio.
                                </p>
                                <p className="mt-9 text-[15px] text-[var(--ink-2)]">
                                    Preferisci scrivere?{' '}
                                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Programma Fondatori (${verifiedCode})`)}`}
                                       className="link-u font-semibold text-[var(--ink)]">{CONTACT_EMAIL}</a>
                                    <br />Il tuo codice invito: <strong className="tnum text-[var(--ink)]">{verifiedCode}</strong>
                                </p>
                            </div>
                            <div className="lg:col-span-7">
                                <div className="rounded-[28px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(42,31,24,.35)] sm:p-9">
                                    <ContactForm inviteCode={verifiedCode} />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="on-night">
                <div className="wrap flex flex-col gap-2 py-8 text-[13px] text-[var(--on-night-2)] sm:flex-row sm:items-center sm:justify-between">
                    <span>{BRAND_NAME} è un prodotto {COMPANY_NAME} · {COMPANY_LEGAL.holder}, {COMPANY_LEGAL.address} · P.IVA {COMPANY_LEGAL.vat}</span>
                    <span className="flex gap-5">
                        <Link to="/privacy" className="link-u">Privacy</Link>
                        <Link to="/cookie-policy" className="link-u">Cookie</Link>
                    </span>
                </div>
            </footer>
        </div>
    );
};

export default FounderInvitePage;
