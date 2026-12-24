import { useEffect } from 'react';
import { type Lang, pairOf } from './lang';

/** Dominio pubblico del sito vetrina (canonical, og:url, hreflang, dati strutturati). */
export const SITE_URL = 'https://dineup.axiomgroup.it';

type Head = {
    title: string;
    description: string;
    /** Percorso della pagina, es. "/menu-digitale" ("/" per la home). */
    path: string;
    lang: Lang;
    /** Oggetti schema.org, uno per <script type="application/ld+json">. */
    jsonLd?: object[];
};

/**
 * Titolo, meta description, Open Graph, canonical, lingua (lang, og:locale, hreflang) e dati
 * strutturati della pagina. Tutto torna com'era quando la pagina si smonta (le altre rotte
 * dell'app hanno il loro titolo).
 */
export function useSeoHead({ title, description, path, lang, jsonLd = [] }: Head) {
    const ld = JSON.stringify(jsonLd);
    useEffect(() => {
        const url = SITE_URL + path;
        const restore: (() => void)[] = [];
        const head = document.head;
        const html = document.documentElement;

        const prevTitle = document.title;
        document.title = title;
        restore.push(() => { document.title = prevTitle; });

        const prevLang = html.getAttribute('lang');
        html.setAttribute('lang', lang);
        restore.push(() => { if (prevLang !== null) html.setAttribute('lang', prevLang); });

        const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
            let el = head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
            if (el) {
                const prev = el.getAttribute('content');
                const node = el;
                restore.push(() => { if (prev !== null) node.setAttribute('content', prev); });
            } else {
                el = document.createElement('meta');
                el.setAttribute(attr, key);
                head.appendChild(el);
                const node = el;
                restore.push(() => node.remove());
            }
            el.setAttribute('content', value);
        };
        setMeta('name', 'description', description);
        setMeta('property', 'og:title', title);
        setMeta('property', 'og:description', description);
        setMeta('property', 'og:url', url);
        setMeta('property', 'og:locale', lang === 'en' ? 'en_GB' : 'it_IT');

        let canonical = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (canonical) {
            const prev = canonical.getAttribute('href');
            const node = canonical;
            restore.push(() => { if (prev !== null) node.setAttribute('href', prev); });
        } else {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            head.appendChild(canonical);
            const node = canonical;
            restore.push(() => node.remove());
        }
        canonical.setAttribute('href', url);

        // hreflang: la stessa pagina nell'altra lingua (+ x-default = italiano). Quelli della
        // versione statica (scripts/prerender.mjs) vengono tolti per non averli doppi.
        head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(n => n.remove());
        const pair = pairOf(path);
        if (pair) {
            ([['it', pair[0]], ['en', pair[1]], ['x-default', pair[0]]] as const).forEach(([hl, p]) => {
                const l = document.createElement('link');
                l.rel = 'alternate';
                l.hreflang = hl;
                l.href = SITE_URL + p;
                head.appendChild(l);
                restore.push(() => l.remove());
            });
        }

        // Quelli già presenti nella versione statica (scripts/prerender.mjs) sarebbero doppi
        head.querySelectorAll('script[data-prerendered]').forEach(n => n.remove());
        (JSON.parse(ld) as object[]).forEach(obj => {
            const s = document.createElement('script');
            s.type = 'application/ld+json';
            s.text = JSON.stringify(obj);
            head.appendChild(s);
            restore.push(() => s.remove());
        });

        return () => restore.reverse().forEach(fn => fn());
    }, [title, description, path, lang, ld]);
}

/** Schema FAQPage da una lista di domande e risposte (testo semplice). */
export const faqJsonLd = (items: { q: string; a: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(i => ({
        '@type': 'Question',
        name: i.q,
        acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
});

/** Schema SoftwareApplication di DineUp con il prezzo di partenza (Base). */
export const productJsonLd = (description: string, lang: Lang) => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'DineUp',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, iOS',
    inLanguage: lang,
    url: SITE_URL + (lang === 'en' ? '/en' : '/'),
    description,
    offers: {
        '@type': 'Offer',
        price: '5',
        priceCurrency: 'EUR',
        description: lang === 'en'
            ? 'Base plan: QR digital menu and venue website. The first 6 months are free, then €5 a month (no VAT added).'
            : 'Piano Base: menu digitale con QR e sito del locale. I primi 6 mesi sono gratis, poi 5 € al mese (prezzo finale).',
    },
    publisher: { '@type': 'Organization', name: 'Axiom Group', url: 'https://axiomgroup.it' },
});

/** Pagine dedicate per lingua (link interni dalla home, dal piè di pagina e tra loro). */
export const SEO_PAGES: Record<Lang, readonly { path: string; label: string }[]> = {
    it: [
        { path: '/menu-digitale', label: 'Menu digitale con QR' },
        { path: '/ordini-al-tavolo', label: 'Ordini al tavolo' },
        { path: '/gestionale-ristorante', label: 'Gestionale per ristoranti' },
        { path: '/menu-digitale-pizzeria', label: 'Menu digitale per pizzerie' },
        { path: '/menu-digitale-bar', label: 'Menu digitale per bar e pub' },
    ],
    en: [
        { path: '/en/digital-menu', label: 'QR code digital menu' },
        { path: '/en/qr-table-ordering', label: 'QR table ordering' },
        { path: '/en/restaurant-management-software', label: 'Restaurant management software' },
        { path: '/en/pizzeria-digital-menu', label: 'Digital menu for pizzerias' },
        { path: '/en/bar-digital-menu', label: 'Digital menu for bars and pubs' },
    ],
};
