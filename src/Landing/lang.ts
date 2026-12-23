import { useLocation } from 'react-router';

/**
 * Lingua del sito vetrina, ricavata dall'indirizzo: le pagine in inglese stanno sotto /en,
 * quelle in italiano alla radice. Niente rilevamento automatico dal browser: ogni lingua ha
 * il suo indirizzo, così Google indicizza entrambe (hreflang in seo.ts).
 */
export type Lang = 'it' | 'en';

export const isEnPath = (pathname: string) => pathname === '/en' || pathname.startsWith('/en/');

export const useLang = (): Lang => (isEnPath(useLocation().pathname) ? 'en' : 'it');

/** Home di ciascuna lingua. */
export const homePath = (lang: Lang) => (lang === 'en' ? '/en' : '/');

/**
 * Pagine corrispondenti nelle due lingue: [italiano, inglese]. Servono per i link hreflang,
 * il selettore della lingua, la sitemap (public/sitemap.xml), il prerender (scripts/prerender.mjs)
 * e nginx.conf. I percorsi sono riservati come nomi locale nel backend (AuthService.RESERVED_LOCALNAMES).
 */
export const PAGE_PAIRS: readonly (readonly [string, string])[] = [
    ['/', '/en'],
    ['/menu-digitale', '/en/digital-menu'],
    ['/ordini-al-tavolo', '/en/qr-table-ordering'],
    ['/gestionale-ristorante', '/en/restaurant-management-software'],
    ['/menu-digitale-pizzeria', '/en/pizzeria-digital-menu'],
    ['/menu-digitale-bar', '/en/bar-digital-menu'],
    // Guide (GuidePage.tsx, contenuti in guides.ts)
    ['/guide', '/en/guides'],
    ['/guide/allergeni-menu-ristorante', '/en/guides/restaurant-menu-allergens'],
    ['/guide/come-creare-menu-qr', '/en/guides/how-to-create-a-qr-code-menu'],
    // Note legali (GeneralPages)
    ['/privacy', '/en/privacy'],
    ['/cookie-policy', '/en/cookie-policy'],
];

/** Percorso di una guida o dell'elenco delle guide. */
export const isGuidePath = (p: string) => /^\/(guide|en\/guides)(\/|$)/.test(p);
/** Percorso delle note legali. */
export const isLegalPath = (p: string) => /^(\/en)?\/(privacy|cookie-policy)$/.test(p);

/** La stessa pagina nell'altra lingua (o la home, se non ha una traduzione). */
export function alternatePath(pathname: string, to: Lang): string {
    const clean = pathname.replace(/\/+$/, '') || '/';
    const pair = PAGE_PAIRS.find(([it, en]) => it === clean || en === clean);
    if (!pair) return homePath(to);
    return to === 'en' ? pair[1] : pair[0];
}

/** Coppia [it, en] della pagina corrente, se esiste. */
export const pairOf = (pathname: string) => {
    const clean = pathname.replace(/\/+$/, '') || '/';
    return PAGE_PAIRS.find(([it, en]) => it === clean || en === clean);
};
