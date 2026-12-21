import { useEffect } from 'react';

/** Dominio pubblico del sito vetrina (canonical, og:url, dati strutturati). */
export const SITE_URL = 'https://dineup.axiomgroup.it';

type Head = {
    title: string;
    description: string;
    /** Percorso della pagina, es. "/menu-digitale" ("/" per la home). */
    path: string;
    /** Oggetti schema.org, uno per <script type="application/ld+json">. */
    jsonLd?: object[];
};

/**
 * Titolo, meta description, Open Graph, canonical e dati strutturati della pagina.
 * Tutto torna com'era quando la pagina si smonta (le altre rotte dell'app hanno il loro titolo).
 */
export function useSeoHead({ title, description, path, jsonLd = [] }: Head) {
    const ld = JSON.stringify(jsonLd);
    useEffect(() => {
        const url = SITE_URL + path;
        const restore: (() => void)[] = [];

        const prevTitle = document.title;
        document.title = title;
        restore.push(() => { document.title = prevTitle; });

        const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
            let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
            if (el) {
                const prev = el.getAttribute('content');
                const node = el;
                restore.push(() => { if (prev !== null) node.setAttribute('content', prev); });
            } else {
                el = document.createElement('meta');
                el.setAttribute(attr, key);
                document.head.appendChild(el);
                const node = el;
                restore.push(() => node.remove());
            }
            el.setAttribute('content', value);
        };
        setMeta('name', 'description', description);
        setMeta('property', 'og:title', title);
        setMeta('property', 'og:description', description);
        setMeta('property', 'og:url', url);

        let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (canonical) {
            const prev = canonical.getAttribute('href');
            const node = canonical;
            restore.push(() => { if (prev !== null) node.setAttribute('href', prev); });
        } else {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
            const node = canonical;
            restore.push(() => node.remove());
        }
        canonical.setAttribute('href', url);

        // Quelli già presenti nella versione statica (scripts/prerender.mjs) sarebbero doppi
        document.head.querySelectorAll('script[data-prerendered]').forEach(n => n.remove());
        (JSON.parse(ld) as object[]).forEach(obj => {
            const s = document.createElement('script');
            s.type = 'application/ld+json';
            s.text = JSON.stringify(obj);
            document.head.appendChild(s);
            restore.push(() => s.remove());
        });

        return () => restore.reverse().forEach(fn => fn());
    }, [title, description, path, ld]);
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
export const productJsonLd = (description: string) => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'DineUp',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, iOS',
    url: SITE_URL + '/',
    description,
    offers: {
        '@type': 'Offer',
        price: '5',
        priceCurrency: 'EUR',
        description: 'Piano Base: menu digitale con QR e sito del locale. I primi 6 mesi sono gratis, poi 5 € al mese (IVA esclusa).',
    },
    publisher: { '@type': 'Organization', name: 'Axiom Group', url: 'https://axiomgroup.it' },
});

/** Pagine dedicate (link interni dalla home e tra loro). */
export const SEO_PAGES = [
    { path: '/menu-digitale', label: 'Menu digitale con QR' },
    { path: '/ordini-al-tavolo', label: 'Ordini al tavolo' },
    { path: '/gestionale-ristorante', label: 'Gestionale per ristoranti' },
] as const;
