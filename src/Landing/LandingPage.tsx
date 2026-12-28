import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
    ArrowRight, Check, CreditCard, FileText, Landmark, Lightbulb, Pause, PenLine, Play, Wallet, X,
} from 'lucide-react';
import './landing.css';
import { AI_NAME, BRAND_NAME, COMPANY_NAME, CONTACT_EMAIL } from './brand';
import { SiteFooter, SiteHeader } from './SiteChrome';
import { SEO_PAGES, faqJsonLd, productJsonLd, useSeoHead } from './seo';
import { type Lang, homePath, useLang } from './lang';
import { AiCard, OrderCard } from './AppCards';
import EveningStory from './EveningStory';
import Features from './Features';
import Pricing from './Pricing';
import ContactForm from './ContactForm';

// ─── Testi (italiano e inglese) ─────────────────────────────────────────────────
// Parola chiave principale: "menu digitale per ristoranti" / "digital menu for restaurants"
// (title, description, H1, testo visibile).
type Faq = { q: string; a: string };

const FAQ_IT: Faq[] = [
    {
        q: 'I clienti devono scaricare un’app?',
        a: 'No. Inquadrano il QR e il menu si apre nel browser del telefono. Anche DineUp Sala, l’app dei camerieri, si usa dal browser dello smartphone: niente store, niente installazioni.',
    },
    {
        q: 'Posso provare DineUp gratis?',
        a: 'Sì. Il piano Base, con menu digitale, QR e sito del locale, è gratis per i primi 4 mesi e non serve la carta di credito per iniziare. Il menu lo prepariamo insieme a te.',
    },
    {
        q: 'Va bene per pizzerie, bar e pub?',
        a: 'Sì. Le comande si dividono per reparto (cucina, forno, bar) e ogni stampante riceve solo i suoi piatti; l’asporto ha fasce orarie con capienza; il menu si aggiorna in tempo reale quando una birra o un piatto finisce.',
    },
    {
        q: 'Il menu digitale è in più lingue?',
        a: 'Sì. I piatti si traducono in automatico e il cliente sceglie la sua lingua dal menu.',
    },
    {
        q: 'Come vengono indicati gli allergeni?',
        a: 'Per ogni piatto scegli quali dei 14 allergeni del Regolamento UE 1169/2011 contiene, e il cliente li vede nel menu accanto al piatto.',
    },
    {
        q: 'Cos’è il QR dinamico?',
        a: 'È in arrivo. Un piccolo schermo e-ink appoggiato sul tavolo. Il QR cambierà a ogni nuovo cliente, quindi potrà ordinare solo chi è seduto lì: niente ordini fantasma da un QR fotografato la settimana prima.',
    },
    {
        q: 'Dove finiscono i soldi dei pagamenti online?',
        a: `Sul tuo account Stripe o SumUp, quindi sul tuo conto. ${BRAND_NAME} crea l’ordine e verifica il pagamento, ma non incassa e non trattiene nulla: paghi solo le commissioni del tuo contratto con il provider. E i pagamenti online sono facoltativi.`,
    },
    {
        q: 'Che stampanti posso usare?',
        a: 'Stampanti Star con CloudPRNT, stampanti termiche ESC/POS in rete locale, oppure un tablet Android con l’app RawBT collegato alla stampante. Puoi averne più di una, ognuna con le sue categorie: cucina, bar, pizzeria.',
    },
    {
        q: `Cosa fa ${AI_NAME}?`,
        a: `${AI_NAME} è il motore di intelligenza artificiale integrato in ${BRAND_NAME}. Legge ordini, incassi e prenotazioni del locale e ogni mattina trovi un riepilogo in dashboard e nell’app, ti suggerisce cosa cambiare nel menu e ti aiuta a scrivere le descrizioni dei piatti.`,
    },
    {
        q: 'Posso cambiare menu e prezzi durante il servizio?',
        a: 'Sì. Le modifiche dalla dashboard arrivano subito su tavoli e telefoni dei camerieri, senza ristampare nulla. Un piatto finito si segna esaurito con un clic.',
    },
    {
        q: 'Quanto costa?',
        a: 'La Base (menu digitale con QR e sito del locale) è gratis per i primi 4 mesi, poi costa 5 € al mese. Sala 39 €, Online 19 €, Fedeltà 15 € al mese, ognuno con la Base compresa; il pacchetto Completo, con AxiomAI, 70 € al mese. Con il pagamento annuale hai 2 mesi gratis: per esempio la Base costa 50 € all’anno invece di 60 €. Sono prezzi finali, senza IVA da aggiungere, e non c’è nessuna commissione sugli ordini. Per più locali o esigenze particolari ti facciamo una proposta su misura.',
    },
    {
        q: 'Posso disdire quando voglio?',
        a: 'Sì. Con il pagamento mensile disdici quando vuoi; con l’annuale paghi 10 mesi in anticipo e ne usi 12.',
    },
];

const FAQ_EN: Faq[] = [
    {
        q: 'Do guests need to download an app?',
        a: 'No. They scan the QR code and the menu opens in their phone’s browser. DineUp Sala, the waiter app, also runs in the smartphone browser: no app stores, nothing to install.',
    },
    {
        q: 'Can I try DineUp for free?',
        a: 'Yes. The Base plan, with the digital menu, QR codes and venue website, is free for the first 4 months and you don’t need a credit card to start. We set up the menu together with you.',
    },
    {
        q: 'Does it work for pizzerias, bars and pubs?',
        a: 'Yes. Tickets are split by station (kitchen, pizza oven, bar) and each printer gets only its own items; takeaway has time slots with capacity; the menu updates in real time when a beer or a dish runs out.',
    },
    {
        q: 'Is the digital menu available in several languages?',
        a: 'Yes. Dishes are translated automatically and guests choose their language from the menu.',
    },
    {
        q: 'What language are the dashboard and staff apps in?',
        a: 'The guest menu can be shown in several languages. The dashboard and the staff apps are currently in Italian: if your team works in another language, write to us and we’ll help you get set up.',
    },
    {
        q: 'How are allergens shown?',
        a: 'For each dish you choose which of the 14 allergens listed in EU Regulation 1169/2011 it contains, and guests see them next to the dish on the menu.',
    },
    {
        q: 'Where does the money from online payments go?',
        a: `To your own Stripe or SumUp account, and from there to your bank account. ${BRAND_NAME} creates the order and checks the payment, but never collects or keeps any money: you only pay the fees of your own contract with the provider. Online payments are optional.`,
    },
    {
        q: 'Which printers can I use?',
        a: 'Star printers with CloudPRNT, ESC/POS thermal printers on the local network, or an Android tablet with the RawBT app connected to the printer. You can have more than one, each with its own categories: kitchen, bar, pizza oven.',
    },
    {
        q: `What does ${AI_NAME} do?`,
        a: `${AI_NAME} is the artificial intelligence engine built into ${BRAND_NAME}. It reads your venue’s orders, takings and reservations: every morning you find a summary in the dashboard and in the app, with suggestions on what to change on the menu, and it helps you write dish descriptions.`,
    },
    {
        q: 'Can I change the menu and prices during service?',
        a: 'Yes. Changes made in the dashboard reach tables and waiters’ phones immediately, with nothing to reprint. A dish that runs out is marked sold out with one click.',
    },
    {
        q: 'How much does it cost?',
        a: 'Base (QR digital menu and venue website) is free for the first 4 months, then €5 a month. Sala €39, Online €19, Loyalty €15 a month, each with Base included; the Complete package, with AxiomAI, €70 a month. Pay yearly and get 2 months free: Base, for example, is €50 a year instead of €60. These are final prices, with no VAT added, and there is no commission on orders. For several venues or special requirements we’ll make you a tailored offer.',
    },
    {
        q: 'Can I cancel at any time?',
        a: 'Yes. With monthly billing you can cancel whenever you like; with yearly billing you pay 10 months upfront and use 12.',
    },
];

const COPY = {
    it: {
        title: `Menu digitale per ristoranti con QR e ordini al tavolo | ${BRAND_NAME}`,
        description:
            'Menu digitale con QR per ristoranti, pizzerie, bar e pub: ordini dal tavolo, comande in cucina, ' +
            'cassa, prenotazioni e asporto. 4 mesi gratis, poi da 5 € al mese.',
        faq: FAQ_IT,
        start: [
            { t: 'Ci racconti il locale', d: 'Tavoli, reparti, stampanti, asporto. Bastano dieci minuti.' },
            { t: 'Prepariamo tutto insieme', d: 'Menu, QR sui tavoli, stampanti e inviti allo staff.' },
            { t: 'Primo servizio', d: 'Il primo ordine parte dal tavolo. Noi restiamo a portata di telefono.' },
        ],
        skip: 'Vai al contenuto',
        videoLabel: `Il video di ${BRAND_NAME} (35 secondi)`,
        closeVideo: 'Chiudi il video',
        h1: 'Menu digitale e gestionale per ristoranti, pizzerie, bar e pub',
        display: ['Tutto il tuo locale,', 'in un’unica app'],
        heroLead: `Il tavolo ordina, la sala lo sa, la cucina stampa, il conto si chiude. E la mattina dopo ${AI_NAME} ti racconta com’è andata.`,
        demo: 'Richiedi una demo',
        watch: 'Guarda il video',
        facts: [
            ['App da scaricare', 'Nessuna'],
            ['Commissioni sui tuoi incassi', '0%'],
            ['Comande', 'Stampate da sole'],
            ['Ogni mattina', `Il riepilogo di ${AI_NAME}`],
        ],
        pauseBg: 'Metti in pausa il video di sfondo',
        playBg: 'Riproduci il video di sfondo',
        dish: 'Controfiletto scottato sulla griglia, rosmarino fresco e sale in fiocchi. Arriva in tavola già tagliato, con patate al forno croccanti.',
        suggested: 'Descrizione suggerita',
        dishName: 'Tagliata al rosmarino · IT · EN · DE',
        useIt: 'Usa nel menu',
        rewrite: 'Riscrivi',
        aiEyebrow: `${AI_NAME} · intelligenza artificiale integrata`,
        aiTitle: 'Ogni mattina, il punto sulla sera prima',
        aiLead: `${AI_NAME} legge ordini, incassi e prenotazioni del tuo locale e te li restituisce in poche righe chiare: cosa ha funzionato, cosa è finito troppo presto, cosa conviene cambiare.`,
        aiItems: [
            { t: 'Riepiloghi giornalieri e settimanali', d: 'Incasso, coperti, piatti più venduti, confronto con la settimana prima.' },
            { t: 'Consigli sul menu', d: 'Cosa spingere, cosa togliere, quanto preparare per il sabato.' },
            { t: 'Descrizioni dei piatti', d: 'Scritte a partire dagli ingredienti, anche in altre lingue. Tu correggi e pubblichi.' },
        ],
        payEyebrow: 'Pagamenti',
        payTitle: ['I soldi vanno sul tuo conto. ', 'Non sul nostro'],
        payLead: `Colleghi il tuo account Stripe o SumUp e i clienti pagano dal telefono o in contactless. L’incasso arriva a te con i tempi e le commissioni del tuo contratto: ${BRAND_NAME} non fa da intermediario e non prende percentuali.`,
        payItems: [
            ['Facoltativi', 'Se non li attivi, si paga in cassa come sempre.'],
            ['Anticipati dove serve', 'Solo per l’asporto, solo al tavolo, o entrambi.'],
            ['Niente doppi incassi', 'Un ordine pagato online risulta già saldato in cassa.'],
            ['Report per periodo', 'Incassi e pagamenti filtrati per date.'],
        ],
        amount: '86,50 €',
        zero: '0,00 €',
        payFigure: 'Il percorso di un pagamento da 86,50 €',
        payRows: [
            ['Il tavolo 7 paga', 'dal telefono o in contactless'],
            ['Il tuo Stripe o SumUp', 'account del locale, contratto tuo'],
            ['Il tuo conto', 'accredito diretto'],
        ],
        kept: `Trattenuto da ${BRAND_NAME}`,
        howEyebrow: 'Come funziona',
        howTitle: 'Una sera, dall’ordine al conto',
        howLead: 'Tavolo 7, sabato sera. Ecco cosa succede, e chi vede cosa, senza un solo foglietto.',
        featEyebrow: 'Tutto quello che fa',
        featTitle: 'Nove strumenti. Un solo posto dove guardare',
        featLead: 'Cambi un prezzo e cambia ovunque: sul tavolo, sui telefoni della sala, in cassa.',
        introEyebrow: 'Menu digitale per ristoranti',
        introTitle: 'Il menu digitale che fa anche il resto',
        priceEyebrow: 'Prezzi',
        priceTitle: 'Parti gratis. Paghi solo quello che usi',
        priceLead: 'Quattro mesi di Base gratis, poi aggiungi i moduli che ti servono quando ti servono. Nessuna percentuale sui tuoi incassi.',
        faqEyebrow: 'Domande',
        faqTitle: 'Le domande che ci fanno tutti',
        faqMissing: 'Non trovi la tua?',
        writeUs: 'Scrivici',
        contactEyebrow: 'Richiedi una demo',
        contactTitle: 'Parliamo del tuo locale',
        contactLead: `Raccontaci come lavorate e cosa vorreste cambiare. Ti risponde una persona di ${COMPANY_NAME}, non un bot.`,
        preferEmail: 'Preferisci l’email?',
        already: 'Hai già un locale attivo?',
        dashboard: 'Accedi alla dashboard',
    },
    en: {
        title: `Digital menu for restaurants with QR ordering | ${BRAND_NAME}`,
        description:
            'QR code digital menu for restaurants, pizzerias, bars and pubs: table ordering, kitchen tickets, ' +
            'till, reservations and takeaway. 4 months free, then from €5 a month.',
        faq: FAQ_EN,
        start: [
            { t: 'Tell us about your venue', d: 'Tables, stations, printers, takeaway. Ten minutes is enough.' },
            { t: 'We set it up together', d: 'Menu, table QR codes, printers and staff invitations.' },
            { t: 'First service', d: 'The first order comes from the table. We stay a phone call away.' },
        ],
        skip: 'Skip to content',
        videoLabel: `The ${BRAND_NAME} video (35 seconds)`,
        closeVideo: 'Close video',
        h1: 'Digital menu and management software for restaurants, pizzerias, bars and pubs',
        display: ['Your whole venue,', 'in one app'],
        heroLead: `The table orders, the floor knows, the kitchen prints, the bill gets settled. And the next morning ${AI_NAME} tells you how it went.`,
        demo: 'Book a demo',
        watch: 'Watch the video',
        facts: [
            ['Apps to download', 'None'],
            ['Commission on your takings', '0%'],
            ['Kitchen tickets', 'Print themselves'],
            ['Every morning', `The ${AI_NAME} summary`],
        ],
        pauseBg: 'Pause the background video',
        playBg: 'Play the background video',
        dish: 'Sirloin seared on the grill, fresh rosemary and flaky salt. Served already sliced, with crispy roast potatoes.',
        suggested: 'Suggested description',
        dishName: 'Rosemary sliced steak · IT · EN · DE',
        useIt: 'Use on menu',
        rewrite: 'Rewrite',
        aiEyebrow: `${AI_NAME} · built-in artificial intelligence`,
        aiTitle: 'Every morning, a recap of the night before',
        aiLead: `${AI_NAME} reads your venue’s orders, takings and reservations and gives them back in a few clear lines: what worked, what ran out too early, what’s worth changing.`,
        aiItems: [
            { t: 'Daily and weekly summaries', d: 'Takings, covers, best sellers, compared with the week before.' },
            { t: 'Menu advice', d: 'What to push, what to drop, how much to prep for Saturday.' },
            { t: 'Dish descriptions', d: 'Written from the ingredients, in other languages too. You edit and publish.' },
        ],
        payEyebrow: 'Payments',
        payTitle: ['The money goes to your account. ', 'Not ours'],
        payLead: `Connect your own Stripe or SumUp account and guests pay by phone or contactless. Takings reach you on the timing and fees of your own contract: ${BRAND_NAME} is not an intermediary and takes no percentage.`,
        payItems: [
            ['Optional', 'If you don’t switch them on, guests pay at the till as usual.'],
            ['Upfront where needed', 'Only for takeaway, only at the table, or both.'],
            ['No double charging', 'An order paid online already shows as settled at the till.'],
            ['Reports by period', 'Takings and payments filtered by date.'],
        ],
        amount: '€86.50',
        zero: '€0.00',
        payFigure: 'The journey of an €86.50 payment',
        payRows: [
            ['Table 7 pays', 'by phone or contactless'],
            ['Your Stripe or SumUp', 'the venue’s account, your contract'],
            ['Your bank account', 'paid out directly'],
        ],
        kept: `Kept by ${BRAND_NAME}`,
        howEyebrow: 'How it works',
        howTitle: 'One evening, from order to bill',
        howLead: 'Table 7, Saturday night. Here’s what happens, and who sees what, without a single paper slip.',
        featEyebrow: 'Everything it does',
        featTitle: 'Nine tools. One place to look',
        featLead: 'Change a price and it changes everywhere: on the table, on the waiters’ phones, at the till.',
        introEyebrow: 'Digital menu for restaurants',
        introTitle: 'The digital menu that does the rest too',
        priceEyebrow: 'Pricing',
        priceTitle: 'Start free. Pay only for what you use',
        priceLead: 'Four months of Base for free, then add the modules you need when you need them. No percentage of your takings.',
        faqEyebrow: 'FAQ',
        faqTitle: 'The questions everyone asks us',
        faqMissing: 'Can’t find yours?',
        writeUs: 'Write to us',
        contactEyebrow: 'Book a demo',
        contactTitle: 'Let’s talk about your venue',
        contactLead: `Tell us how you work and what you’d like to change. A real person from ${COMPANY_NAME} will reply, not a bot.`,
        preferEmail: 'Prefer email?',
        already: 'Already have an active venue?',
        dashboard: 'Log in to the dashboard',
    },
};

type Copy = (typeof COPY)['it'];
const useCopy = (): Copy => COPY[useLang()];

/** Testo visibile per i motori di ricerca (sezione #menu-digitale), con i link alle pagine dedicate. */
const IntroText: React.FC<{ lang: Lang }> = ({ lang }) => {
    const b = (t: string) => <strong className="text-[var(--ink)]">{t}</strong>;
    return lang === 'en' ? (
        <>
            <p>
                {BRAND_NAME} started as a {b('digital menu for restaurants')}, pizzerias, bars and pubs: print the QR code,
                put it on the table and guests open the menu in their phone’s browser, without downloading any app.
                Every dish has photos, a description, variants, extras and allergens, and the menu is translated
                automatically into other languages. If a dish runs out or you change a price, you do it from the
                dashboard or your phone and it changes at once on every QR, with nothing to reprint.
            </p>
            <p>
                From the menu you move on to {b('QR table ordering')}: guests order from their own phone, even as a
                group on the same bill, and the ticket reaches the kitchen split by station and printed automatically.
                Waiters follow tables and ready dishes with the {BRAND_NAME} Sala app, the till closes the bill per table
                and online payments land in your own Stripe or SumUp account, with no percentage for us.
            </p>
            <p>
                When you need them, add reservations, takeaway and delivery from your venue website, a digital loyalty
                card and {AI_NAME}, which sums up the evening for you every morning. It all starts with the digital menu:
                the first four months are free, then €5 a month, and we set the menu up together with you.
            </p>
        </>
    ) : (
        <>
            <p>
                {BRAND_NAME} nasce come {b('menu digitale per ristoranti')}, pizzerie, bar e pub: stampi il QR, lo metti
                sul tavolo e il cliente apre il menu nel browser del telefono, senza scaricare nessuna app. Ogni piatto ha
                foto, descrizione, varianti, aggiunte e allergeni, e il menu si traduce in automatico in altre lingue.
                Se un piatto finisce o cambi un prezzo, lo fai dalla dashboard o dal telefono e cambia subito su tutti i
                QR, senza ristampare niente.
            </p>
            <p>
                Dal menu si passa agli {b('ordini al tavolo')}: il cliente ordina dal suo telefono, anche in gruppo sullo
                stesso conto, e la comanda arriva in cucina divisa per reparto, stampata da sola. I camerieri seguono
                tavoli e piatti pronti con l’app {BRAND_NAME} Sala, la cassa chiude il conto per tavolo e i pagamenti
                online arrivano sul tuo Stripe o SumUp, senza percentuali per noi.
            </p>
            <p>
                Quando ti serve aggiungi prenotazioni, asporto e consegne dal sito del locale, la tessera fedeltà
                digitale e {AI_NAME}, che ogni mattina ti riassume la serata. Si parte dal menu digitale: i primi quattro
                mesi sono gratis, poi 5 € al mese, e il menu lo prepariamo insieme a te.
            </p>
        </>
    );
};

// ─── Animazioni ─────────────────────────────────────────────────────────────────
const EASE = [0.2, 0.7, 0.2, 1] as const;

const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number; as?: 'div' | 'li' }> = ({ children, className, delay = 0, as = 'div' }) => {
    const reduce = useReducedMotion();
    const Comp = as === 'li' ? motion.li : motion.div;
    if (reduce) return as === 'li' ? <li className={className}>{children}</li> : <div className={className}>{children}</div>;
    return (
        <Comp
            className={className}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay, ease: EASE }}
        >
            {children}
        </Comp>
    );
};

// ─── Modale video ───────────────────────────────────────────────────────────────
const VideoDialog: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
    const c = useCopy();
    const ref = useRef<HTMLDialogElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const d = ref.current;
        if (!d) return;
        if (open && !d.open) {
            d.showModal();
            videoRef.current?.play().catch(() => { /* l'utente può premere play */ });
        } else if (!open && d.open) {
            d.close();
        }
    }, [open]);

    return (
        <dialog
            ref={ref}
            className="du-dialog"
            aria-label={c.videoLabel}
            onClose={() => { videoRef.current?.pause(); onClose(); }}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="du-dialog-inner">
                <button type="button" className="du-close" aria-label={c.closeVideo} onClick={onClose} autoFocus>
                    <X size={22} aria-hidden="true" />
                </button>
                {open && (
                    <video
                        ref={videoRef}
                        src="/landing/dineup-teaser.mp4"
                        poster="/landing/hero-poster.webp"
                        controls
                        playsInline
                        preload="metadata"
                    />
                )}
            </div>
        </dialog>
    );
};

// ─── Hero ───────────────────────────────────────────────────────────────────────
const Hero: React.FC<{ onPlay: () => void }> = ({ onPlay }) => {
    const c = useCopy();
    const reduce = useReducedMotion();
    const videoRef = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(!reduce);

    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        if (playing) v.play().catch(() => setPlaying(false));
        else v.pause();
    }, [playing]);

    const fade = (delay: number) => reduce ? {} : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.8, delay, ease: EASE },
    };

    return (
        <section aria-labelledby="hero-title" className="hero">
            <video
                ref={videoRef}
                className="hero-media"
                src="/landing/hero-loop.mp4"
                poster="/landing/hero-poster.webp"
                muted
                loop
                playsInline
                autoPlay={!reduce}
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
            />
            <div className="hero-shade" aria-hidden="true" />

            <div className="wrap relative pt-28 pb-8 sm:pb-10">
                <motion.h1 id="hero-title" className="eyebrow on-dark" {...fade(0.1)}>
                    {c.h1}
                </motion.h1>
                <motion.p
                    className="display mt-5 [text-wrap:wrap] text-[clamp(42px,12vw,58px)] sm:text-[76px] lg:text-[88px] xl:text-[104px]"
                    {...fade(0.2)}
                >
                    {c.display[0]}<br />
                    <span className="text-[var(--orange)]">{c.display[1]}</span>
                </motion.p>
                <div className="grid items-end gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <motion.p className="mt-6 max-w-[580px] text-[17px] sm:text-[19px] leading-[1.55] text-[rgba(251,247,243,.86)]" {...fade(0.32)}>
                            {c.heroLead}
                        </motion.p>
                        <motion.div className="mt-8 flex flex-wrap items-center gap-3" {...fade(0.42)}>
                            <a href="#contatti" className="btn btn-orange">
                                {c.demo} <ArrowRight size={18} className="arr" aria-hidden="true" />
                            </a>
                            <button type="button" className="btn btn-glass pl-4" onClick={onPlay}>
                                <span className="play-dot ml-0" aria-hidden="true"><Play size={14} fill="currentColor" /></span>
                                {c.watch} <span className="font-semibold opacity-75">35 s</span>
                            </button>
                        </motion.div>
                    </div>

                    <motion.div
                        className="hidden lg:flex lg:col-span-4 justify-end pb-2"
                        initial={reduce ? false : { opacity: 0, x: 30, y: 10 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ duration: 0.8, delay: 1.1, ease: EASE }}
                    >
                        <OrderCard className="max-w-[330px]" />
                    </motion.div>
                </div>

                <div className="hero-facts mt-12 sm:mt-14 flex items-end justify-between gap-6 pt-5">
                    <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
                        {c.facts.map(([k, v]) => (
                            <div key={k}>
                                <dt>{k}</dt>
                                <dd>{v}</dd>
                            </div>
                        ))}
                    </dl>
                    <button
                        type="button"
                        className="icon-btn shrink-0"
                        onClick={() => setPlaying(p => !p)}
                        aria-label={playing ? c.pauseBg : c.playBg}
                    >
                        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                    </button>
                </div>
            </div>
        </section>
    );
};

// ─── AxiomAI ────────────────────────────────────────────────────────────────────
const AiWriter: React.FC = () => {
    const c = useCopy();
    const DISH_TEXT = c.dish;
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const reduce = useReducedMotion();
    const [n, setN] = useState(reduce ? DISH_TEXT.length : 0);

    useEffect(() => {
        if (reduce || !inView || n >= DISH_TEXT.length) return;
        const t = window.setTimeout(() => setN(x => Math.min(DISH_TEXT.length, x + 2)), 28);
        return () => window.clearTimeout(t);
    }, [inView, n, reduce, DISH_TEXT.length]);

    const done = n >= DISH_TEXT.length;
    return (
        <div ref={ref} className="acard max-w-[330px]">
            <div className="ac-hd">
                <span className="ac-ic"><PenLine size={20} strokeWidth={2.2} aria-hidden="true" /></span>
                <div>
                    <div className="ac-ttl">{c.suggested}</div>
                    <div className="ac-sub">{c.dishName}</div>
                </div>
            </div>
            <div className="ac-hr" />
            <p className="text-[14.5px] leading-[1.5] min-h-[88px]" aria-label={DISH_TEXT}>
                <span aria-hidden="true" className={done ? '' : 'caret'}>{DISH_TEXT.slice(0, n)}</span>
            </p>
            <div className="flex gap-2">
                <span className="pill p-dk">{c.useIt}</span>
                <span className="pill p-or">{c.rewrite}</span>
            </div>
        </div>
    );
};

const AI_ICONS = [FileText, Lightbulb, PenLine];

const AiSection: React.FC = () => {
    const c = useCopy();
    return (
    <section id="axiomai" aria-labelledby="ai-title" className="on-night relative overflow-hidden">
        <div className="glow w-[520px] h-[520px] -right-40 -top-40" aria-hidden="true" />
        <div className="glow w-[380px] h-[380px] -left-48 bottom-0 opacity-50" aria-hidden="true" />
        <div className="wrap relative py-20 sm:py-28">
            <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-6">
                    <p className="eyebrow">{c.aiEyebrow}</p>
                    <h2 id="ai-title" className="h2 mt-5">{c.aiTitle}</h2>
                    <p className="lead mt-5 max-w-[520px]">{c.aiLead}</p>
                    <ul className="mt-9 grid gap-5">
                        {c.aiItems.map(({ t, d }, i) => { const Icon = AI_ICONS[i]; return (
                            <li key={t} className="flex gap-4">
                                <span className="ai-li-ic"><Icon size={20} aria-hidden="true" /></span>
                                <div>
                                    <p className="text-[18px] font-extrabold leading-tight" style={{ fontFamily: 'var(--f-display)' }}>{t}</p>
                                    <p className="mt-1 text-[15px] text-[var(--on-night-2)]">{d}</p>
                                </div>
                            </li>
                        ); })}
                    </ul>
                </Reveal>
                <Reveal className="lg:col-span-6" delay={0.15}>
                    <div className="relative mx-auto max-w-[520px] lg:mr-0">
                        <AiCard className="max-w-[400px] [&_.ac-big]:text-[44px]" />
                        <div className="mt-[-28px] ml-auto w-[88%] max-w-[330px] relative sm:mt-[-40px]">
                            <AiWriter />
                        </div>
                    </div>
                </Reveal>
            </div>
        </div>
    </section>
    );
};

// ─── Pagamenti ──────────────────────────────────────────────────────────────────
const PaymentsSection: React.FC = () => {
    const c = useCopy();
    return (
    <section id="pagamenti" aria-labelledby="pagamenti-title" className="bg-[var(--cream-2)]">
        <div className="wrap py-20 sm:py-28">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-6">
                    <p className="eyebrow">{c.payEyebrow}</p>
                    <h2 id="pagamenti-title" className="h2 mt-5">
                        {c.payTitle[0]}<span className="text-[var(--orange-text)]">{c.payTitle[1]}</span>
                    </h2>
                    <p className="lead mt-5 max-w-[520px]">{c.payLead}</p>
                    <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                        {c.payItems.map(([t, d]) => (
                            <li key={t} className="flex gap-3">
                                <Check size={20} className="mt-0.5 flex-none text-[var(--orange-text)]" aria-hidden="true" />
                                <div>
                                    <p className="font-bold">{t}</p>
                                    <p className="text-[14.5px] text-[var(--ink-2)]">{d}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.15}>
                    <figure className="money" aria-label={c.payFigure}>
                        <div className="money-row">
                            <span className="feat-ic"><CreditCard size={21} aria-hidden="true" /></span>
                            <div className="flex-1">
                                <p className="font-bold leading-tight">{c.payRows[0][0]}</p>
                                <p className="text-[13.5px] text-[var(--muted)]">{c.payRows[0][1]}</p>
                            </div>
                            <span className="ac-big text-[24px]">{c.amount}</span>
                        </div>
                        <div className="money-link" aria-hidden="true" />
                        <div className="money-row">
                            <span className="feat-ic"><Wallet size={21} aria-hidden="true" /></span>
                            <div className="flex-1">
                                <p className="font-bold leading-tight">{c.payRows[1][0]}</p>
                                <p className="text-[13.5px] text-[var(--muted)]">{c.payRows[1][1]}</p>
                            </div>
                        </div>
                        <div className="money-link" aria-hidden="true" />
                        <div className="money-row is-you">
                            <span className="feat-ic bg-white text-[var(--ok)]"><Landmark size={21} aria-hidden="true" /></span>
                            <div className="flex-1">
                                <p className="font-bold leading-tight">{c.payRows[2][0]}</p>
                                <p className="text-[13.5px] text-[#166534]">{c.payRows[2][1]}</p>
                            </div>
                            <span className="ac-big text-[24px] text-[#166534]">{c.amount}</span>
                        </div>
                        <figcaption className="mt-2 flex items-center justify-between gap-4 rounded-[16px] px-4 py-3 text-[14px]">
                            <span className="text-[var(--ink-2)]">{c.kept}</span>
                            <span className="ac-big text-[20px]">{c.zero}</span>
                        </figcaption>
                    </figure>
                </Reveal>
            </div>
        </div>
    </section>
    );
};

// ─── Pagina ─────────────────────────────────────────────────────────────────────
const LandingPage: React.FC = () => {
    const lang = useLang();
    const c = COPY[lang];
    useSeoHead({
        title: c.title,
        description: c.description,
        path: homePath(lang),
        lang,
        jsonLd: [productJsonLd(c.description, lang), faqJsonLd(c.faq)],
    });
    const [videoOpen, setVideoOpen] = useState(false);

    return (
        <div className="lp min-h-screen" id="top">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--ink)] focus:px-5 focus:py-2.5 focus:text-white">
                {c.skip}
            </a>
            <SiteHeader onHome />

            <main id="main">
                <Hero onPlay={() => setVideoOpen(true)} />

                {/* ── Una sera ──────────────────────────────────────────── */}
                <section id="serata" aria-labelledby="serata-title">
                    <div className="wrap py-20 sm:py-28">
                        <Reveal className="mb-10 lg:mb-14 grid gap-5 lg:grid-cols-12 lg:items-end">
                            <div className="lg:col-span-7">
                                <p className="eyebrow">{c.howEyebrow}</p>
                                <h2 id="serata-title" className="h2 mt-5">{c.howTitle}</h2>
                            </div>
                            <p className="lead lg:col-span-4 lg:col-start-9">{c.howLead}</p>
                        </Reveal>
                        <EveningStory />
                    </div>
                </section>

                {/* ── Funzioni ──────────────────────────────────────────── */}
                <section id="funzioni" aria-labelledby="funzioni-title" className="pb-20 sm:pb-28">
                    <div className="wrap">
                        <Reveal className="mb-10 grid gap-5 lg:grid-cols-12 lg:items-end">
                            <div className="lg:col-span-7">
                                <p className="eyebrow">{c.featEyebrow}</p>
                                <h2 id="funzioni-title" className="h2 mt-5">{c.featTitle}</h2>
                            </div>
                            <p className="lead lg:col-span-4 lg:col-start-9">{c.featLead}</p>
                        </Reveal>
                        <Reveal><Features /></Reveal>
                    </div>
                </section>

                {/* ── Menu digitale (testo per i motori di ricerca, visibile) ── */}
                <section id="menu-digitale" aria-labelledby="intro-title" className="bg-[var(--cream-2)]">
                    <div className="wrap py-20 sm:py-24">
                        <Reveal className="grid gap-10 lg:grid-cols-12 lg:gap-10">
                            <div className="lg:col-span-4">
                                <p className="eyebrow">{c.introEyebrow}</p>
                                <h2 id="intro-title" className="h2 mt-5">{c.introTitle}</h2>
                            </div>
                            <div className="lg:col-span-8 grid gap-5 text-[17px] leading-[1.65] text-[var(--ink-2)] max-w-[760px]">
                                <IntroText lang={lang} />
                                <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-[16px] font-semibold">
                                    {SEO_PAGES[lang].map(pg => (
                                        <li key={pg.path}>
                                            <Link to={pg.path} className="link-u text-[var(--ink)]">{pg.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Reveal>
                    </div>
                </section>

                <AiSection />
                <PaymentsSection />

                {/* ── Prezzi ────────────────────────────────────────────── */}
                <section id="prezzi" aria-labelledby="prezzi-title">
                    <div className="wrap py-20 sm:py-28">
                        <Reveal className="mb-10 grid gap-5 lg:grid-cols-12 lg:items-end">
                            <div className="lg:col-span-7">
                                <p className="eyebrow">{c.priceEyebrow}</p>
                                <h2 id="prezzi-title" className="h2 mt-5">{c.priceTitle}</h2>
                            </div>
                            <p className="lead lg:col-span-4 lg:col-start-9">{c.priceLead}</p>
                        </Reveal>
                        <Reveal><Pricing /></Reveal>
                    </div>
                </section>

                {/* ── FAQ ───────────────────────────────────────────────── */}
                <section id="faq" aria-labelledby="faq-title">
                    <div className="wrap py-20 sm:py-28">
                        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
                            <Reveal className="lg:col-span-4">
                                <p className="eyebrow">{c.faqEyebrow}</p>
                                <h2 id="faq-title" className="h2 mt-5">{c.faqTitle}</h2>
                                <p className="mt-5 text-[16px] text-[var(--ink-2)]">
                                    {c.faqMissing} <a href="#contatti" className="link-u font-semibold text-[var(--ink)]">{c.writeUs}</a>.
                                </p>
                            </Reveal>
                            <div className="lg:col-span-8 border-b border-[var(--rule-2)]">
                                {c.faq.map(item => (
                                    <details key={item.q} className="border-t border-[var(--rule-2)]">
                                        <summary className="flex items-center gap-4 py-5 text-[18px] sm:text-[19px] font-extrabold leading-snug"
                                                 style={{ fontFamily: 'var(--f-display)' }}>
                                            <span className="flex-1">{item.q}</span>
                                            <span aria-hidden="true" className="faq-mark" />
                                        </summary>
                                        <p className="pb-6 pr-12 text-[16px] text-[var(--ink-2)] max-w-[680px]">{item.a}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Contatti ──────────────────────────────────────────── */}
                <section id="contatti" aria-labelledby="contatti-title" className="bg-[var(--cream-2)]">
                    <div className="wrap py-20 sm:py-28">
                        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
                            <Reveal className="lg:col-span-5">
                                <p className="eyebrow">{c.contactEyebrow}</p>
                                <h2 id="contatti-title" className="h2 mt-5">{c.contactTitle}</h2>
                                <p className="lead mt-5 max-w-[440px]">{c.contactLead}</p>
                                <ol className="mt-9 grid gap-5">
                                    {c.start.map((s, i) => (
                                        <li key={s.t} className="flex gap-4">
                                            <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--ink)] text-[15px] font-black text-white"
                                                  style={{ fontFamily: 'var(--f-display)' }}>{i + 1}</span>
                                            <div>
                                                <p className="text-[17px] font-extrabold leading-tight" style={{ fontFamily: 'var(--f-display)' }}>{s.t}</p>
                                                <p className="mt-0.5 text-[15px] text-[var(--ink-2)]">{s.d}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                                <p className="mt-9 text-[15px] text-[var(--ink-2)]">
                                    {c.preferEmail} <a href={`mailto:${CONTACT_EMAIL}`} className="link-u font-semibold text-[var(--ink)]">{CONTACT_EMAIL}</a>
                                    <br />{c.already} <Link to="/login" className="link-u font-semibold text-[var(--ink)]">{c.dashboard}</Link>
                                </p>
                            </Reveal>
                            <Reveal className="lg:col-span-7" delay={0.1}>
                                <div className="rounded-[28px] bg-white p-5 sm:p-9 shadow-[0_30px_60px_-30px_rgba(42,31,24,.35)]">
                                    <ContactForm />
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter onHome />

            <VideoDialog open={videoOpen} onClose={() => setVideoOpen(false)} />
        </div>
    );
};

export default LandingPage;
