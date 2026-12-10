import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight, Check, Gift, Sparkles, Store, UtensilsCrossed, Smartphone, Award } from 'lucide-react';
import './landing.css';
import { AI_NAME, BRAND_NAME, COMPANY_LEGAL, COMPANY_NAME, CONTACT_EMAIL } from './brand';
import { Wordmark } from './BrandMark';
import ContactForm from './ContactForm';
import { openFounderInviteApi } from '../Utilities/contactApi';

const MODULES = [
    {
        icon: UtensilsCrossed,
        name: 'Modulo Sala',
        tag: `${AI_NAME} inclusa`,
        desc: 'Tavoli, ordini dal telefono del cliente, app per i camerieri, comande in tempo reale in cucina/stampante e cassa.',
    },
    {
        icon: Smartphone,
        name: 'Modulo Online',
        tag: `${AI_NAME} inclusa`,
        desc: 'Prenotazioni tavoli, asporto con fasce orarie, consegne a domicilio e pagamenti online diretti sul tuo conto.',
    },
    {
        icon: Award,
        name: 'Tessere fedeltà',
        tag: `${AI_NAME} inclusa`,
        desc: 'Raccolta punti digitale per i tuoi clienti abituali, sconti dedicati e fidelizzazione senza carte di plastica.',
    },
] as const;

const FounderInvitePage: React.FC = () => {
    const { code } = useParams<{ code: string }>();
    const [status, setStatus] = useState<'loading' | 'valid' | 'invalid'>('loading');
    const [verifiedCode, setVerifiedCode] = useState('');

    // Pagina riservata: non indicizzabile dai motori di ricerca
    useEffect(() => {
        const prevTitle = document.title;
        document.title = `${BRAND_NAME} — Invito Programma Fondatori Brescia`;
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
            <div className="lp min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[var(--ink)] border-t-transparent rounded-full animate-spin" aria-label="Caricamento invito" />
            </div>
        );
    }

    if (status === 'invalid') {
        return (
            <div className="lp min-h-screen flex flex-col">
                <header className="border-b border-[var(--line)]">
                    <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
                        <Link to="/" aria-label={BRAND_NAME}><Wordmark size={24} /></Link>
                    </div>
                </header>
                <main className="flex-1 flex items-center justify-center px-5 py-16">
                    <div className="max-w-md w-full border border-[var(--line)] bg-[var(--paper)] p-7 sm:p-9 text-center">
                        <p className="label text-[var(--accent-text)]">Accesso su invito</p>
                        <h1 className="text-[26px] font-semibold tracking-[-0.03em] leading-tight mt-3">
                            Codice invito non valido
                        </h1>
                        <p className="mt-3 text-[15px] text-[var(--ink-2)] leading-relaxed">
                            Questa pagina è riservata ai locali che hanno ricevuto il volantino del Programma Fondatori.
                            Controlla il QR code oppure visita il sito principale.
                        </p>
                        <Link to="/" className="btn btn-dark mt-6 inline-flex items-center gap-2">
                            Vai al sito {BRAND_NAME} <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="lp min-h-screen flex flex-col">
            {/* Header essenziale */}
            <header className="border-b border-[var(--line)] bg-[var(--bg)]/95 sticky top-0 z-20 backdrop-blur-sm">
                <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                    <Link to="/" aria-label={BRAND_NAME}><Wordmark size={24} /></Link>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] uppercase px-2.5 py-1 border border-[var(--line)] text-[var(--ink-2)]">
                        {verifiedCode}
                    </span>
                </div>
            </header>

            <main className="flex-1">
                {/* Hero riservato */}
                <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-12 sm:pb-16">
                    <div className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] uppercase text-[var(--accent-text)]">
                        <span className="inline-block h-[6px] w-[6px] bg-[var(--accent)]" aria-hidden="true" />
                        Invito riservato · Brescia e provincia
                    </div>

                    <h1 className="mt-4 text-[34px] sm:text-[52px] font-semibold tracking-[-0.035em] leading-[1.04] max-w-3xl">
                        6 mesi gratuiti di {BRAND_NAME}, tutto incluso nel tuo locale.
                    </h1>

                    <p className="mt-5 text-[16px] sm:text-[18px] text-[var(--ink-2)] leading-relaxed max-w-2xl">
                        Hai inquadrato il volantino del <strong className="text-[var(--ink)] font-semibold">Programma Fondatori</strong>.
                        Cerchiamo 15 locali nella zona di Brescia per provare la piattaforma completa per 6 mesi a costo zero:
                        il menù lo carichiamo noi, senza impegno né carta di credito.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <a href="#aderisci" className="btn btn-dark inline-flex items-center gap-2">
                            Richiedi la demo di 20 minuti <ArrowRight className="w-4 h-4" />
                        </a>
                        <a href="#come-funziona" className="btn btn-line">
                            Cosa è incluso
                        </a>
                    </div>

                    {/* 3 pilastri chiari */}
                    <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[var(--line)] pt-8">
                        <div>
                            <div className="flex items-center gap-2 text-[var(--accent-text)] text-xs font-semibold uppercase tracking-[0.1em]">
                                <Gift className="w-4 h-4" /> 6 mesi a 0 €
                            </div>
                            <p className="mt-2 font-semibold text-[16px]">Tutto attivo fin dal primo giorno</p>
                            <p className="mt-1 text-[14px] text-[var(--ink-2)] leading-relaxed">
                                Provi l’intera suite senza limiti per 6 mesi. Nessun vincolo di rinnovo.
                            </p>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-[var(--accent-text)] text-xs font-semibold uppercase tracking-[0.1em]">
                                <Store className="w-4 h-4" /> Pensiamo a tutto noi
                            </div>
                            <p className="mt-2 font-semibold text-[16px]">Carichiamo noi il tuo menù</p>
                            <p className="mt-1 text-[14px] text-[var(--ink-2)] leading-relaxed">
                                Ci mandi le foto o il PDF del menù e prepariamo piatti, varianti, allergeni e QR.
                            </p>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-[var(--accent-text)] text-xs font-semibold uppercase tracking-[0.1em]">
                                <Sparkles className="w-4 h-4" /> Zero sorprese dopo
                            </div>
                            <p className="mt-2 font-semibold text-[16px]">Poi scegli solo ciò che usi</p>
                            <p className="mt-1 text-[14px] text-[var(--ink-2)] leading-relaxed">
                                Finiti i 6 mesi il menù digitale e il sito restano gratuiti; attivi solo i moduli che ti servono.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Struttura Base gratuito + Moduli opzionali (senza prezzi, come richiesto) */}
                <section id="come-funziona" className="border-y border-[var(--line)] bg-[var(--paper)]">
                    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
                        <p className="label text-[var(--accent-text)]">Come funziona dopo i 6 mesi</p>
                        <h2 className="mt-2 text-[26px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-tight max-w-2xl">
                            Una base gratuita per sempre. E aggiungi solo i moduli che ti servono.
                        </h2>

                        {/* Base gratuito */}
                        <div className="mt-8 border border-[var(--ink)] bg-[var(--bg)] p-6 sm:p-7">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-text)]">
                                    Sempre gratuito
                                </span>
                                <span className="text-xs font-semibold px-2.5 py-0.5 bg-[var(--ink)] text-[var(--bg)]">
                                    Modulo Base · 0 €
                                </span>
                            </div>
                            <h3 className="mt-2 text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em]">
                                Menù digitale, sito vetrina e gestione del menù
                            </h3>
                            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px] text-[var(--ink-2)]">
                                {[
                                    'Menù digitale con QR dal telefono (senza app)',
                                    'Gestione piatti, prezzi, varianti, allergeni e traduzioni',
                                    'Sito vetrina del locale personalizzabile',
                                    'Stampa del menù in PDF pronto per la sala',
                                ].map(item => (
                                    <li key={item} className="flex items-start gap-2">
                                        <Check className="w-4 h-4 text-[var(--accent-text)] flex-shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Moduli opzionali con AI inclusa */}
                        <div className="mt-6">
                            <p className="text-[13px] font-semibold text-[var(--ink-2)] mb-3">
                                Moduli aggiuntivi (tutti inclusi gratis nei 6 mesi Fondatori, con <strong className="text-[var(--ink)]">{AI_NAME} inclusa</strong> in ogni modulo):
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {MODULES.map(({ icon: Icon, name, tag, desc }) => (
                                    <div key={name} className="border border-[var(--line)] bg-[var(--bg)] p-5 flex flex-col">
                                        <div className="flex items-center justify-between gap-2">
                                            <Icon className="w-5 h-5 text-[var(--accent-text)]" />
                                            <span className="text-[11px] font-semibold text-[var(--accent-text)] bg-orange-50 border border-orange-200 px-2 py-0.5">
                                                {tag}
                                            </span>
                                        </div>
                                        <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.02em]">{name}</h3>
                                        <p className="mt-1.5 text-[14px] text-[var(--ink-2)] leading-relaxed flex-1">{desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <p className="mt-6 text-[13px] text-[var(--ink-2)]">
                            Cosa chiediamo ai Fondatori in cambio dei 6 mesi gratuiti: un breve parere ogni due settimane per migliorare il prodotto, una testimonianza finale e il permesso di citare il tuo locale.
                        </p>
                    </div>
                </section>

                {/* Form di adesione */}
                <section id="aderisci" className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-5">
                            <p className="label text-[var(--accent-text)]">Passiamo da te</p>
                            <h2 className="mt-2 text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-tight">
                                Demo di 20 minuti direttamente nel tuo locale.
                            </h2>
                            <p className="mt-3 text-[15px] text-[var(--ink-2)] leading-relaxed">
                                Lasciaci il nome del locale e un recapito: ti ricontattiamo per fissare un’ora comoda (anche fuori servizio)
                                e farti vedere tutto dal vivo.
                            </p>
                            <div className="mt-6 pt-5 border-t border-[var(--line)] text-[14px] text-[var(--ink-2)] space-y-1.5">
                                <p>Codice riservato: <strong className="font-mono text-[var(--ink)]">{verifiedCode}</strong></p>
                                <p>
                                    Preferisci scrivere via email?{' '}
                                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Programma Fondatori (${verifiedCode})`)}`} className="underline text-[var(--ink)]">
                                        {CONTACT_EMAIL}
                                    </a>
                                </p>
                            </div>
                        </div>
                        <div className="lg:col-span-7">
                            <ContactForm inviteCode={verifiedCode} />
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-[var(--line)] py-6 text-center text-[12px] text-[var(--ink-2)] px-5">
                {BRAND_NAME} è un prodotto {COMPANY_NAME} di {COMPANY_LEGAL.holder}, {COMPANY_LEGAL.address} · P.IVA {COMPANY_LEGAL.vat} ·{' '}
                <Link to="/privacy" className="underline">Privacy</Link>
            </footer>
        </div>
    );
};

export default FounderInvitePage;
