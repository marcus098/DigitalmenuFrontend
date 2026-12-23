// Google Analytics 4, caricato solo dopo il consenso ai cookie analitici (banner o "Gestisci cookie").
// Prima del consenso non parte nessuna richiesta verso Google; se il consenso viene revocato, GA si ferma
// e i suoi cookie (_ga, _ga_<id>) vengono cancellati.
//
// GA non parte sulle pagine con parametri o codici nell'indirizzo (ritorno SSO e Stripe, link di invito e di
// conferma email): si avvia alla prima pagina "pulita". La prima pagina vista la registra GA (comando config),
// le successive della single-page app si mandano a mano con indirizzo ripulito. Provato: con la misurazione
// avanzata predefinita GA non manda pagine viste da solo sui cambi di rotta.

import { pairOf } from '../Landing/lang';

export const GA_MEASUREMENT_ID = process.env.REACT_APP_GA_ID || 'G-MHTDBZY99Y';

type Gtag = (...args: unknown[]) => void;

declare global {
    interface Window {
        dataLayer?: unknown[];
        gtag?: Gtag;
        [key: `ga-disable-${string}`]: boolean | undefined;
    }
}

let loaded = false;
let enabled = false;
/** L'utente ha acconsentito: GA va avviato appena l'indirizzo è "pulito" */
let wanted = false;

/** Percorso da mandare a GA: senza parametri e senza i codici segreti dei link ricevuti via email. */
export const sanitizePath = (pathname: string): string => {
    const secret = /^\/(urlInvite|confirmAccount|emailNotConfirmed)(\/|$)/i.exec(pathname);
    if (secret) return `/${secret[1]}`;
    return pathname || '/';
};

/**
 * Pagine da non far vedere a GA: link con codici (invito, conferma email), ritorno dall'SSO e qualunque
 * indirizzo con parametri (es. il ritorno da Stripe con il client secret del pagamento, il QR del tavolo).
 * GA legge da solo l'indirizzo del browser per alcuni eventi automatici, quindi su queste pagine non si
 * carica affatto: parte alla prima pagina "pulita".
 */
const isSensitiveUrl = (): boolean => {
    const { pathname, search, hash } = window.location;
    return sanitizePath(pathname) !== pathname || pathname.startsWith('/sso/') || search !== '' || hash !== '';
};

const isPreview = (): boolean => {
    try {
        return new URLSearchParams(window.location.search).get('preview') === '1';
    } catch {
        return false;
    }
};

/** Indirizzo e provenienza ripuliti, impostati su tutti gli eventi (anche quelli automatici di GA:
 *  user_engagement, scroll, ...), che altrimenti userebbero l'indirizzo completo della pagina. */
const pageFields = (pathname: string) => {
    let referrer = '';
    try {
        if (document.referrer) referrer = new URL(document.referrer).origin + '/';
    } catch { /* referrer non valido */ }
    const path = sanitizePath(pathname);
    return { page_path: path, page_location: window.location.origin + path, page_referrer: referrer };
};

const load = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
        // gtag.js vuole proprio l'oggetto arguments
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('set', pageFields(window.location.pathname));
    window.gtag('config', GA_MEASUREMENT_ID, {
        // La prima pagina la registra GA da solo (l'indirizzo qui è già "pulito"); le successive trackPageView
        // Cookie sul solo host corrente: non su .axiomgroup.it, condiviso con gli altri siti
        cookie_domain: window.location.hostname,
        cookie_flags: 'SameSite=Lax;Secure',
        // Solo statistiche: niente Google Signals né personalizzazione degli annunci
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
    });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(s);
    document.addEventListener('click', onContactClick, true);
};

const deleteGaCookies = () => {
    const host = window.location.hostname;
    const parts = host.split('.');
    // GA può averli scritti sul dominio corrente o su quelli superiori: si prova su tutti
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
    document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(n => n === '_ga' || n.startsWith('_ga_') || n === '_gid')
        .forEach(name => domains.forEach(d => {
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/${d}`;
        }));
};

/** Applica la scelta dell'utente: chiamata all'avvio e a ogni cambio di consenso. */
export const setAnalyticsConsent = (granted: boolean): void => {
    if (!GA_MEASUREMENT_ID || typeof window === 'undefined') return;
    wanted = granted && !isPreview();
    if (wanted) {
        start();
    } else if (enabled || loaded) {
        enabled = false;
        lastPath = null;
        window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
        window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
        deleteGaCookies();
    }
};

let lastPath: string | null = null;

const start = () => {
    if (enabled || isSensitiveUrl()) return;
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    const first = !loaded;
    load();
    enabled = true;
    if (first) {
        // page_view automatico del comando config
        lastPath = sanitizePath(window.location.pathname);
    } else {
        window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
        trackPageView(window.location.pathname);
    }
};

/** Pagina vista (chiamata a ogni cambio di rotta). Senza consenso non fa nulla. */
export const trackPageView = (pathname: string): void => {
    if (wanted && !enabled) start();
    if (!enabled || !window.gtag || isSensitiveUrl()) return;
    const path = sanitizePath(pathname);
    if (path === lastPath) return;
    lastPath = path;
    const fields = pageFields(pathname);
    window.gtag('set', fields);
    window.gtag('event', 'page_view', { ...fields, page_title: document.title });
};

/** Pagine del sito vetrina: solo qui un contatto riguarda DineUp. Nei menu dei locali il telefono è quello del ristorante. */
const isSitePage = (path: string): boolean => !!pairOf(path) || path === '/signup' || path === '/invito';
const contactPath = (): string => window.location.pathname.replace(/^\/invito\/.*/, '/invito');

/** Evento con indirizzo ripulito: niente parametri dopo "?" né "#", che possono contenere codici. */
function trackContactEvent(name: string, method: string): void {
    if (!(enabled && window.gtag && window.location.search === '' && isSitePage(contactPath()))) return;
    const path = contactPath();
    window.gtag('event', name, { method, page_path: path, page_location: window.location.origin + path });
}

/** Modulo inviato davvero (dopo la risposta positiva del server): evento generate_lead. */
export function trackLead(method: string): void {
    trackContactEvent('generate_lead', method);
}

/** Clic su telefono, WhatsApp o email: evento contact_click. A Google va solo il tipo, mai il numero o l'indirizzo. */
function onContactClick(event: MouseEvent): void {
    const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') ?? '';
    const method = /^tel:/i.test(href) ? 'phone'
        : /^mailto:/i.test(href) ? 'email'
        : /^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href) ? 'whatsapp'
        : null;
    if (method) trackContactEvent('contact_click', method);
}
