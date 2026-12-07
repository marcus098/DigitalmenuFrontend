import type { Location, To } from 'react-router-dom';
import { clientInstance } from './api';

/**
 * Siti dei locali su sottodominio (es. da-mario.example.com al posto di app.example.com/Da_Mario).
 *
 * Tutta l'app ragiona con percorsi "/<locale>/...": qui il router continua a vederli così, mentre nella barra
 * degli indirizzi il prefisso del locale non compare. Attivo solo se REACT_APP_VENUE_BASE_DOMAIN è impostato.
 */

/** Etichette che sono servizi nostri e non locali. */
const RESERVED_LABELS = new Set(['www', 'app', 'api', 'menu', 'admin', 'reactive', 'mail', 'cdn', 's3', 'staging', 'dev', 'test']);

/** Etichetta del sottodominio se la pagina è aperta sul sito di un locale, altrimenti null. */
export const venueHostLabel = (hostname: string = window.location.hostname): string | null => {
    const base = (process.env.REACT_APP_VENUE_BASE_DOMAIN || '').trim().toLowerCase().replace(/^\./, '');
    if (!base) return null;
    const host = hostname.toLowerCase();
    if (!host.endsWith('.' + base)) return null;
    const label = host.slice(0, -(base.length + 1));
    if (!label || label.includes('.') || RESERVED_LABELS.has(label)) return null;
    return label;
};

/** Indirizzo pubblico del sito di un locale: sottodominio se configurato, altrimenti il percorso classico. */
export const venueSiteUrl = (localname: string): string => {
    const base = (process.env.REACT_APP_VENUE_BASE_DOMAIN || '').trim().toLowerCase().replace(/^\./, '');
    const label = localname.toLowerCase().replace(/_/g, '-');
    if (base && /^[a-z0-9][a-z0-9-]{0,62}$/.test(label) && !RESERVED_LABELS.has(label)) return `https://${label}.${base}`;
    return `${window.location.origin}/${localname}`;
};

/** Nome del locale (quello delle API) a partire dall'etichetta del sottodominio; null se non esiste. */
export const resolveVenueHost = async (label: string): Promise<string | null> => {
    const cacheKey = `rf_venue_host_${label}`;
    try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) return cached;
    } catch { /* storage non disponibile */ }
    try {
        const body: any = (await clientInstance.get(`/api/public/venue-host/${encodeURIComponent(label)}`)).data;
        if (typeof body?.localname === 'string' && body.localname) {
            try { sessionStorage.setItem(cacheKey, body.localname); } catch { /* ignore */ }
            return body.localname;
        }
    } catch { /* 404 o rete */ }
    return null;
};

type Listener = (update: { action: 'POP' | 'PUSH' | 'REPLACE'; location: Location }) => void;

const toPath = (to: To): string =>
    typeof to === 'string' ? to : `${to.pathname ?? '/'}${to.search ?? ''}${to.hash ?? ''}`;

/**
 * Cronologia per il router che aggiunge il prefisso "/<locale>" ai percorsi letti dal browser e lo toglie da
 * quelli scritti. Stessa forma che si aspetta HistoryRouter di react-router 6.
 */
export const createVenueHistory = (localname: string) => {
    const prefix = '/' + localname;
    const hasPrefix = (pathname: string) => {
        const p = pathname.toLowerCase(), pre = prefix.toLowerCase();
        return p === pre || p.startsWith(pre + '/');
    };
    /** percorso del browser → percorso del router */
    const withPrefix = (pathname: string) =>
        hasPrefix(pathname) ? prefix + pathname.slice(prefix.length) : prefix + (pathname === '/' ? '' : pathname);
    /** percorso del router → percorso del browser */
    const withoutPrefix = (path: string) => {
        const cut = path.search(/[?#]/);
        const pathname = cut === -1 ? path : path.slice(0, cut);
        const rest = cut === -1 ? '' : path.slice(cut);
        if (!hasPrefix(pathname)) return path;
        return (pathname.slice(prefix.length) || '/') + rest;
    };

    const read = (): Location => ({
        pathname: withPrefix(window.location.pathname),
        search: window.location.search,
        hash: window.location.hash,
        state: window.history.state?.usr ?? null,
        key: window.history.state?.key ?? 'default',
    });

    // Un vecchio link "sottodominio/<locale>/..." funziona, ma nella barra resta l'indirizzo corto
    if (hasPrefix(window.location.pathname)) {
        window.history.replaceState(window.history.state, '',
            withoutPrefix(window.location.pathname) + window.location.search + window.location.hash);
    }

    const listeners = new Set<Listener>();
    let action: 'POP' | 'PUSH' | 'REPLACE' = 'POP';
    let location = read();

    const notify = (next: 'POP' | 'PUSH' | 'REPLACE') => {
        action = next;
        location = read();
        listeners.forEach(l => l({ action, location }));
    };
    window.addEventListener('popstate', () => notify('POP'));

    const write = (kind: 'PUSH' | 'REPLACE', to: To, state?: unknown) => {
        const url = withoutPrefix(toPath(to));
        const entry = { usr: state ?? null, key: Math.random().toString(36).slice(2, 10) };
        if (kind === 'PUSH') window.history.pushState(entry, '', url);
        else window.history.replaceState(entry, '', url);
        notify(kind);
    };

    return {
        get action() { return action; },
        get location() { return location; },
        createHref: (to: To) => withoutPrefix(toPath(to)),
        push: (to: To, state?: unknown) => write('PUSH', to, state),
        replace: (to: To, state?: unknown) => write('REPLACE', to, state),
        go: (delta: number) => window.history.go(delta),
        listen: (listener: Listener) => {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
    };
};
