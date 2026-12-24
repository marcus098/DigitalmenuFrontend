import type { Lang } from './lang';

/** Prezzi mensili finali in euro: unico punto per il listino (Pricing.tsx), il gestionale e la registrazione. */
export const PRICES = { base: 5, sala: 39, online: 19, fedelta: 15, completo: 70 } as const;

/** Un locale nuovo: prova con tutte le funzioni, poi Base gratis fino a questi mesi dall'iscrizione (li applica il server). */
export const TRIAL_DAYS = 30;
export const BASE_FREE_MONTHS = 6;

export const euro = (n: number, lang: Lang) => (lang === 'en' ? `€${n.toLocaleString('en-GB')}` : `${n.toLocaleString('it-IT')} €`);
