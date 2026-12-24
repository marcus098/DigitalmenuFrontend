import React from 'react';
import { useParams } from 'react-router';
import { useEntitlements } from '../Context/EntitlementsContext';
import { CONTACT_EMAIL } from '../Landing/brand';
import { BASE_FREE_MONTHS, euro, PRICES } from '../Landing/prices';
import { useT, useUiLang, useUiLocale } from '../uiLang';

/** Quanto prima della fine dei mesi gratuiti compare l'avviso. */
const NOTICE_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Striscia per il titolare su prova e piano Base. È solo informativa: alla scadenza niente si spegne, l'incasso del
 * Base è a mano. Senza una data del Base (locale già iscritto, o con un pacchetto a pagamento) resta solo quella della prova.
 */
const PlanStrip: React.FC = () => {
    const { trial, endsAt, baseFreeUntil, baseDue } = useEntitlements();
    const { localname } = useParams();
    const t = useT();
    const locale = useUiLocale();
    const price = euro(PRICES.base, useUiLang());
    const day = (iso: string) => {
        const d = new Date(iso);
        const sameYear = d.getFullYear() === new Date().getFullYear();
        return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
    };

    let text: string | null = null;
    let contact = false;
    if (trial && endsAt) {
        const end = day(endsAt);
        if (baseFreeUntil) {
            const free = day(baseFreeUntil);
            text = t(`Tutte le funzioni sono attive fino al ${end}. Dopo resta il piano Base: gratis fino al ${free}, poi ${price} al mese.`,
                `All features are active until ${end}. After that you keep the Base plan: free until ${free}, then ${price} per month.`);
        } else {
            text = t(`Prova gratuita: tutte le funzioni sono attive fino al ${end}. Dopo, il locale passa al pacchetto gratuito (menu e sito).`,
                `Free trial: all features are active until ${end}. After that, the venue moves to the free plan (menu and website).`);
        }
    } else if (baseFreeUntil) {
        const free = day(baseFreeUntil);
        const left = new Date(baseFreeUntil).getTime() - Date.now();
        if (baseDue && left <= 0) {
            contact = true;
            text = t(`I ${BASE_FREE_MONTHS} mesi gratuiti sono finiti il ${free}. Il piano Base costa ${price} al mese: scrivici per continuare.`,
                `The ${BASE_FREE_MONTHS} free months ended on ${free}. The Base plan costs ${price} per month: write to us to continue.`);
        } else if (left > 0 && left <= NOTICE_MS) {
            text = t(`Il piano Base è gratis fino al ${free}, poi costa ${price} al mese.`, `The Base plan is free until ${free}, then it costs ${price} per month.`);
        }
    }
    if (!text) return null;

    return (
        <div className="bg-primary-50 border-b border-primary-100 px-4 py-1.5 text-center text-xs text-primary-800">
            {text}
            {contact && (
                <>{' '}<a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Piano Base (${localname ?? ''})`)}`} className="font-semibold underline">{CONTACT_EMAIL}</a></>
            )}
        </div>
    );
};

export default PlanStrip;
