import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AI_NAME, BRAND_NAME } from './brand';
import { type Lang, useLang } from './lang';

/**
 * Listino pubblico, in italiano e in inglese. Prezzi finali: regime forfettario, in fattura non c'è IVA. I pacchetti corrispondono ai moduli del backend
 * (AppModule: SALA, ONLINE, LOYALTY, AI; PlanCode: FREE, SALA, COMPLETO, CUSTOM).
 * Annuale = 10 mensilità (2 mesi gratis), pagato in un'unica soluzione.
 * Se cambiano i prezzi, aggiornare anche le FAQ "Quanto costa?" (LandingPage.tsx, seoPages.ts),
 * seo.ts (productJsonLd) e il volantino in Commerciale/DineUp/volantino.
 */
type Plan = {
    id: string;
    name: string;
    /** Prezzo mensile finale in euro. */
    monthly: number;
    note: string;
    pitch: string;
    items: string[];
    featured?: boolean;
};

const PRICES = { base: 5, sala: 39, online: 19, fedelta: 15, completo: 70 } as const;

const PLANS: Record<Lang, { base: Plan; modules: Plan[]; complete: Plan }> = {
    it: {
        base: {
            id: 'base', name: 'Base', monthly: PRICES.base,
            note: 'I primi 6 mesi sono gratis',
            pitch: 'Il menu digitale e il sito del locale. Il punto da cui partono tutti.',
            items: [
                'Menu digitale con QR, si apre nel browser del cliente senza scaricare app',
                'Foto, descrizioni, varianti, aggiunte e allergeni per ogni piatto',
                'Menu in più lingue, con traduzione automatica dei piatti',
                'Piatti esauriti e prezzi aggiornati in tempo reale su tutti i QR',
                'Sito vetrina del locale con template personalizzabili: orari, contatti, menu',
                'Menu in PDF pronto da stampare e QR da mettere sui tavoli',
                'Dashboard web e app DineUp per gestire il menu anche dal telefono',
            ],
        },
        modules: [
            {
                id: 'sala', name: 'Sala', monthly: PRICES.sala,
                note: 'Base compresa',
                pitch: 'Ordini dal tavolo, camerieri, cucina e cassa collegati tra loro.',
                items: [
                    'Ordini dal tavolo: il cliente ordina dal suo telefono, anche in gruppo con lo stesso conto',
                    'QR per ogni tavolo, mappa della sala e stato dei tavoli in tempo reale',
                    'App DineUp Sala per i camerieri: ordini presi al tavolo e notifica quando un piatto è pronto',
                    'Comande stampate da sole, divise per reparto: cucina, bar, pizzeria (CloudPRNT, ESC/POS, tablet con RawBT)',
                    'Cassa: conto per tavolo, sconti, chiusura in un tocco, pagamenti già fatti online scalati',
                    'Staff con inviti e ruoli, storico degli ordini e andamento degli incassi',
                ],
            },
            {
                id: 'online', name: 'Online', monthly: PRICES.online,
                note: 'Base compresa',
                pitch: 'Prenotazioni, asporto e consegne dal tuo sito. Senza commissioni sugli ordini.',
                items: [
                    'Prenotazioni dal sito del locale o inserite dallo staff, con calendario, conferme e no-show',
                    'Asporto con fasce orarie e capienza, pausa quando la cucina è piena, giorni di chiusura',
                    'Consegna a domicilio con zone e costi, consegna gratis sopra una soglia, giro dei rider pianificato e pagamento alla consegna',
                    'Numero del cliente verificato con un codice via SMS: niente ordini falsi',
                    'Pagamenti online sul tuo Stripe o SumUp: i soldi arrivano a te e a noi non va nessuna percentuale',
                ],
            },
            {
                id: 'fedelta', name: 'Fedeltà', monthly: PRICES.fedelta,
                note: 'Base compresa',
                pitch: 'Clienti che tornano, senza tessere di cartone.',
                items: [
                    'Tessera digitale con QR inviata al cliente via email',
                    'Punti caricati alla chiusura del conto, visite contate in automatico',
                    'Premi e soglie decisi da te',
                    'Si legge in cassa con lo scanner o la fotocamera',
                ],
            },
        ],
        complete: {
            id: 'completo', name: 'Completo', monthly: PRICES.completo,
            note: 'Base, Sala, Online e Fedeltà compresi',
            pitch: `Tutto ${BRAND_NAME}: Base, Sala, Online e Fedeltà, più ${AI_NAME}.`,
            featured: true,
            items: [
                'Tutto quello che c’è in Base, Sala, Online e Fedeltà',
                `${AI_NAME}: ogni mattina il riepilogo della sera prima, con incasso, comande e piatti più venduti`,
                `${AI_NAME}: consigli su cosa cambiare nel menu, descrizioni dei piatti e testi del sito scritti per te`,
                'Un solo abbonamento per tutto il locale',
            ],
        },
    },
    en: {
        base: {
            id: 'base', name: 'Base', monthly: PRICES.base,
            note: 'The first 6 months are free',
            pitch: 'The digital menu and the venue website. Where everyone starts.',
            items: [
                'QR digital menu that opens in the guest’s browser, no app to download',
                'Photos, descriptions, variants, extras and allergens for every dish',
                'Menu in multiple languages, with automatic translation of dishes',
                'Sold-out dishes and prices updated in real time on every QR',
                'Venue website with customisable templates: opening hours, contacts, menu',
                'Print-ready PDF menu and QR codes for your tables',
                'Web dashboard and the DineUp app to manage the menu from your phone too',
            ],
        },
        modules: [
            {
                id: 'sala', name: 'Sala', monthly: PRICES.sala,
                note: 'Base included',
                pitch: 'Table ordering, waiters, kitchen and till, all connected.',
                items: [
                    'Table ordering: guests order from their own phone, even as a group on one bill',
                    'A QR for every table, a floor map and live table status',
                    'DineUp Sala waiter app: orders taken at the table and a notification when a dish is ready',
                    'Tickets print by themselves, split by station: kitchen, bar, pizza oven (CloudPRNT, ESC/POS, tablet with RawBT)',
                    'Till: bill per table, discounts, one-tap close, online payments already deducted',
                    'Staff invitations and roles, order history and revenue trends',
                ],
            },
            {
                id: 'online', name: 'Online', monthly: PRICES.online,
                note: 'Base included',
                pitch: 'Reservations, takeaway and delivery from your own website. No commission on orders.',
                items: [
                    'Reservations from the venue website or entered by staff, with calendar, confirmations and no-shows',
                    'Takeaway with time slots and capacity, pause when the kitchen is full, closing days',
                    'Delivery with zones and fees, free delivery above a threshold, planned rider rounds and cash on delivery',
                    'Customer phone number verified by SMS code: no fake orders',
                    'Online payments on your own Stripe or SumUp: the money goes to you and we take no percentage',
                ],
            },
            {
                id: 'fedelta', name: 'Loyalty', monthly: PRICES.fedelta,
                note: 'Base included',
                pitch: 'Guests who come back, without paper stamp cards.',
                items: [
                    'Digital card with a QR code, emailed to the guest',
                    'Points added when the bill is closed, visits counted automatically',
                    'Rewards and thresholds set by you',
                    'Scanned at the till with a barcode scanner or the camera',
                ],
            },
        ],
        complete: {
            id: 'completo', name: 'Complete', monthly: PRICES.completo,
            note: 'Base, Sala, Online and Loyalty included',
            pitch: `All of ${BRAND_NAME}: Base, Sala, Online and Loyalty, plus ${AI_NAME}.`,
            featured: true,
            items: [
                'Everything in Base, Sala, Online and Loyalty',
                `${AI_NAME}: every morning, a summary of the night before with revenue, tickets and best sellers`,
                `${AI_NAME}: advice on what to change on the menu, dish descriptions and website copy written for you`,
                'One subscription for the whole venue',
            ],
        },
    },
};

const UI = {
    it: {
        perMonth: '/mese', perYear: '/anno',
        insteadOf: (full: string) => `Invece di ${full}: 2 mesi gratis`,
        orYearly: (y: string) => `Oppure ${y} all’anno, 2 mesi gratis`,
        best: 'Conviene', billing: 'Fatturazione', monthly: 'Mensile', yearly: 'Annuale', twoFree: '2 mesi gratis',
        yearlyNote: 'Annuale: paghi 10 mesi e ne usi 12, in un’unica fattura.',
        monthlyNote: 'Mensile: disdici quando vuoi.',
        sixFree: '6 mesi gratis',
        forSix: (then: string) => `per 6 mesi, poi ${then}`,
        noCard: 'Nessuna carta richiesta per iniziare',
        customTitle: 'Su misura',
        customText: 'Più locali, una catena, solo alcuni moduli insieme o un’esigenza particolare? Ti prepariamo una proposta su misura.',
        contact: 'Contattaci',
        fine: `Prezzi finali, senza IVA da aggiungere. L’annuale vale 10 mensilità, pagate in anticipo. I pagamenti online passano dal tuo account Stripe o SumUp con le commissioni del tuo contratto: ${BRAND_NAME} non trattiene nulla sugli ordini. Stampanti e hardware non inclusi.`,
    },
    en: {
        perMonth: '/month', perYear: '/year',
        insteadOf: (full: string) => `Instead of ${full}: 2 months free`,
        orYearly: (y: string) => `Or ${y} a year, 2 months free`,
        best: 'Best value', billing: 'Billing', monthly: 'Monthly', yearly: 'Yearly', twoFree: '2 months free',
        yearlyNote: 'Yearly: pay for 10 months, use 12, on a single invoice.',
        monthlyNote: 'Monthly: cancel whenever you like.',
        sixFree: '6 months free',
        forSix: (then: string) => `for 6 months, then ${then}`,
        noCard: 'No card needed to get started',
        customTitle: 'Tailored',
        customText: 'Several venues, a chain, just a few modules together or a special requirement? We’ll put together a tailored offer.',
        contact: 'Contact us',
        fine: `Final prices, no VAT added. Yearly billing equals 10 monthly payments, paid upfront. Online payments go through your own Stripe or SumUp account at the fees of your own contract: ${BRAND_NAME} takes nothing from your orders. Printers and hardware not included.`,
    },
};

type Billing = 'monthly' | 'yearly';

const euro = (n: number, lang: Lang) => (lang === 'en' ? `€${n.toLocaleString('en-GB')}` : `${n.toLocaleString('it-IT')} €`);
/** Annuale: 12 mesi al prezzo di 10. */
const yearly = (monthly: number) => monthly * 10;

const PriceLine: React.FC<{ monthly: number; billing: Billing }> = ({ monthly, billing }) => {
    const lang = useLang();
    const ui = UI[lang];
    return (
        <>
            <p className="mt-5 flex items-baseline gap-1">
                <span className="price-num tnum">{euro(billing === 'yearly' ? yearly(monthly) : monthly, lang)}</span>
                <span className="price-unit">{billing === 'yearly' ? ui.perYear : ui.perMonth}</span>
            </p>
            <p className="price-sub tnum">
                {billing === 'yearly' ? ui.insteadOf(euro(monthly * 12, lang)) : ui.orYearly(euro(yearly(monthly), lang))}
            </p>
        </>
    );
};

const PlanCard: React.FC<{ plan: Plan; billing: Billing; className?: string }> = ({ plan, billing, className }) => {
    const ui = UI[useLang()];
    return (
        <article
            aria-labelledby={`plan-${plan.id}`}
            className={`price-card ${plan.featured ? 'is-featured' : ''} ${className ?? ''}`}
        >
            <div className="flex items-start justify-between gap-3">
                <h3 id={`plan-${plan.id}`} className="feat-t" style={{ fontSize: 24 }}>{plan.name}</h3>
                {plan.featured && <span className="price-badge">{ui.best}</span>}
            </div>
            <p className="price-pitch price-pitch-fix mt-2">{plan.pitch}</p>
            <PriceLine monthly={plan.monthly} billing={billing} />
            <p className="price-note mt-2">{plan.note}</p>
            <ul className="mt-5 grid gap-2.5">
                {plan.items.map(it => (
                    <li key={it} className="flex gap-2.5 text-[14.5px] leading-snug">
                        <Check size={18} className="price-check mt-0.5 flex-none" aria-hidden="true" />
                        <span>{it}</span>
                    </li>
                ))}
            </ul>
        </article>
    );
};

const BillingSwitch: React.FC<{ value: Billing; onChange: (b: Billing) => void }> = ({ value, onChange }) => {
    const ui = UI[useLang()];
    return (
        <div className="price-switch" role="radiogroup" aria-label={ui.billing}>
            {(['monthly', 'yearly'] as Billing[]).map(b => (
                <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={value === b}
                    className={value === b ? 'is-on' : ''}
                    onClick={() => onChange(b)}
                >
                    {b === 'monthly' ? ui.monthly : ui.yearly}
                    {b === 'yearly' && <span className="price-switch-save">{ui.twoFree}</span>}
                </button>
            ))}
        </div>
    );
};

const Pricing: React.FC = () => {
    const lang = useLang();
    const ui = UI[lang];
    const { base: BASE, modules, complete } = PLANS[lang];
    const [billing, setBilling] = useState<Billing>('monthly');
    return (
    <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
            <BillingSwitch value={billing} onChange={setBilling} />
            <p className="text-[13.5px] text-[var(--muted)]">
                {billing === 'yearly' ? ui.yearlyNote : ui.monthlyNote}
            </p>
        </div>

        {/* Base: larga, con i 6 mesi gratis in evidenza */}
        <article aria-labelledby="plan-base" className="price-card price-base grid gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
                <span className="price-badge is-ok">{ui.sixFree}</span>
                <h3 id="plan-base" className="feat-t mt-3" style={{ fontSize: 28 }}>{BASE.name}</h3>
                <p className="price-pitch mt-2">{BASE.pitch}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="price-num tnum">{euro(0, lang)}</span>
                    <span className="price-unit">
                        {ui.forSix(billing === 'yearly'
                            ? `${euro(yearly(BASE.monthly), lang)}${ui.perYear}`
                            : `${euro(BASE.monthly, lang)}${ui.perMonth}`)}
                    </span>
                </p>
                <p className="price-sub tnum">
                    {billing === 'yearly' ? ui.insteadOf(euro(BASE.monthly * 12, lang)) : ui.orYearly(euro(yearly(BASE.monthly), lang))}
                </p>
                <p className="price-note mt-2">{ui.noCard}</p>
            </div>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7 lg:self-center">
                {BASE.items.map(it => (
                    <li key={it} className="flex gap-2.5 text-[14.5px] leading-snug">
                        <Check size={18} className="price-check mt-0.5 flex-none" aria-hidden="true" />
                        <span>{it}</span>
                    </li>
                ))}
            </ul>
        </article>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {modules.map(p => <PlanCard key={p.id} plan={p} billing={billing} />)}
            <PlanCard plan={complete} billing={billing} />
        </div>

        {/* Su misura */}
        <article aria-labelledby="plan-custom" className="price-card price-custom flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-[640px]">
                <h3 id="plan-custom" className="feat-t" style={{ fontSize: 24 }}>{ui.customTitle}</h3>
                <p className="price-pitch mt-2">{ui.customText}</p>
            </div>
            <a href="#contatti" className="btn btn-ink flex-none">
                {ui.contact} <ArrowRight size={18} className="arr" aria-hidden="true" />
            </a>
        </article>

        <p className="text-[13.5px] text-[var(--muted)]">{ui.fine}</p>
    </div>
    );
};

export default Pricing;
