import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AI_NAME, BRAND_NAME } from './brand';

/**
 * Listino pubblico (IVA esclusa). I pacchetti corrispondono ai moduli del backend
 * (AppModule: SALA, ONLINE, LOYALTY, AI; PlanCode: FREE, SALA, COMPLETO, CUSTOM).
 * Annuale = 10 mensilità (2 mesi gratis), pagato in un'unica soluzione.
 * Se cambiano i prezzi, aggiornare anche la FAQ "Quanto costa?" e il volantino in Commerciale/DineUp/volantino.
 */
type Plan = {
    id: string;
    name: string;
    /** Prezzo mensile in euro (IVA esclusa). */
    monthly: number;
    note: string;
    pitch: string;
    items: string[];
    featured?: boolean;
};

const BASE: Plan = {
    id: 'base',
    name: 'Base',
    monthly: 5,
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
};

const MODULES: Plan[] = [
    {
        id: 'sala',
        name: 'Sala',
        monthly: 39,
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
        id: 'online',
        name: 'Online',
        monthly: 19,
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
        id: 'fedelta',
        name: 'Fedeltà',
        monthly: 15,
        note: 'Base compresa',
        pitch: 'Clienti che tornano, senza tessere di cartone.',
        items: [
            'Tessera digitale con QR inviata al cliente via email',
            'Punti caricati alla chiusura del conto, visite contate in automatico',
            'Premi e soglie decisi da te',
            'Si legge in cassa con lo scanner o la fotocamera',
        ],
    },
];

const COMPLETE: Plan = {
    id: 'completo',
    name: 'Completo',
    monthly: 70,
    note: 'Base, Sala, Online e Fedeltà compresi',
    pitch: `Tutto ${BRAND_NAME}: Base, Sala, Online e Fedeltà, più ${AI_NAME}.`,
    featured: true,
    items: [
        'Tutto quello che c’è in Base, Sala, Online e Fedeltà',
        `${AI_NAME}: ogni mattina il riepilogo della sera prima, con incasso, comande e piatti più venduti`,
        `${AI_NAME}: consigli su cosa cambiare nel menu, descrizioni dei piatti e testi del sito scritti per te`,
        'Un solo abbonamento per tutto il locale',
    ],
};

type Billing = 'mensile' | 'annuale';

const euro = (n: number) => `${n.toLocaleString('it-IT')} €`;
/** Annuale: 12 mesi al prezzo di 10. */
const yearly = (monthly: number) => monthly * 10;

const PriceLine: React.FC<{ monthly: number; billing: Billing }> = ({ monthly, billing }) => (
    <>
        <p className="mt-5 flex items-baseline gap-1">
            <span className="price-num tnum">{euro(billing === 'annuale' ? yearly(monthly) : monthly)}</span>
            <span className="price-unit">{billing === 'annuale' ? '/anno' : '/mese'}</span>
        </p>
        <p className="price-sub tnum">
            {billing === 'annuale'
                ? `Invece di ${euro(monthly * 12)}: 2 mesi gratis`
                : `Oppure ${euro(yearly(monthly))} all’anno, 2 mesi gratis`}
        </p>
    </>
);

const PlanCard: React.FC<{ plan: Plan; billing: Billing; className?: string }> = ({ plan, billing, className }) => (
    <article
        aria-labelledby={`plan-${plan.id}`}
        className={`price-card ${plan.featured ? 'is-featured' : ''} ${className ?? ''}`}
    >
        <div className="flex items-start justify-between gap-3">
            <h3 id={`plan-${plan.id}`} className="feat-t" style={{ fontSize: 24 }}>{plan.name}</h3>
            {plan.featured && <span className="price-badge">Conviene</span>}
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

const BillingSwitch: React.FC<{ value: Billing; onChange: (b: Billing) => void }> = ({ value, onChange }) => (
    <div className="price-switch" role="radiogroup" aria-label="Fatturazione">
        {(['mensile', 'annuale'] as Billing[]).map(b => (
            <button
                key={b}
                type="button"
                role="radio"
                aria-checked={value === b}
                className={value === b ? 'is-on' : ''}
                onClick={() => onChange(b)}
            >
                {b === 'mensile' ? 'Mensile' : 'Annuale'}
                {b === 'annuale' && <span className="price-switch-save">2 mesi gratis</span>}
            </button>
        ))}
    </div>
);

const Pricing: React.FC = () => {
    const [billing, setBilling] = useState<Billing>('mensile');
    return (
    <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
            <BillingSwitch value={billing} onChange={setBilling} />
            <p className="text-[13.5px] text-[var(--muted)]">
                {billing === 'annuale'
                    ? 'Annuale: paghi 10 mesi e ne usi 12, in un’unica fattura.'
                    : 'Mensile: disdici quando vuoi.'}
            </p>
        </div>

        {/* Base: larga, con i 6 mesi gratis in evidenza */}
        <article aria-labelledby="plan-base" className="price-card price-base grid gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
                <span className="price-badge is-ok">6 mesi gratis</span>
                <h3 id="plan-base" className="feat-t mt-3" style={{ fontSize: 28 }}>{BASE.name}</h3>
                <p className="price-pitch mt-2">{BASE.pitch}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="price-num tnum">0 €</span>
                    <span className="price-unit">
                        per 6 mesi, poi {billing === 'annuale' ? `${euro(yearly(BASE.monthly))}/anno` : `${euro(BASE.monthly)}/mese`}
                    </span>
                </p>
                <p className="price-sub tnum">
                    {billing === 'annuale'
                        ? `Invece di ${euro(BASE.monthly * 12)}: 2 mesi gratis`
                        : `Oppure ${euro(yearly(BASE.monthly))} all’anno, 2 mesi gratis`}
                </p>
                <p className="price-note mt-2">Nessuna carta richiesta per iniziare</p>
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
            {MODULES.map(p => <PlanCard key={p.id} plan={p} billing={billing} />)}
            <PlanCard plan={COMPLETE} billing={billing} />
        </div>

        {/* Su misura */}
        <article aria-labelledby="plan-custom" className="price-card price-custom flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-[640px]">
                <h3 id="plan-custom" className="feat-t" style={{ fontSize: 24 }}>Su misura</h3>
                <p className="price-pitch mt-2">
                    Più locali, una catena, solo alcuni moduli insieme o un’esigenza particolare?
                    Ti prepariamo una proposta su misura.
                </p>
            </div>
            <a href="#contatti" className="btn btn-ink flex-none">
                Contattaci <ArrowRight size={18} className="arr" aria-hidden="true" />
            </a>
        </article>

        <p className="text-[13.5px] text-[var(--muted)]">
            Prezzi IVA esclusa. L’annuale vale 10 mensilità, pagate in anticipo. I pagamenti online passano dal tuo account Stripe o SumUp con le commissioni
            del tuo contratto: DineUp non trattiene nulla sugli ordini. Stampanti e hardware non inclusi.
        </p>
    </div>
    );
};

export default Pricing;
