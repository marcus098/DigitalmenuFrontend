import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { clientInstance, instance } from './api';
import { tr } from '../uiLang';

/** Moduli vendibili (stessi nomi del backend, AppModule). */
export type AppModule = 'SALA' | 'ONLINE' | 'LOYALTY' | 'AI';
export type PlanCode = 'FREE' | 'BASE' | 'SALA' | 'COMPLETO' | 'CUSTOM';

export const ALL_MODULES: AppModule[] = ['SALA', 'ONLINE', 'LOYALTY', 'AI'];

// Getter: il testo segue la lingua dell'interfaccia al momento della lettura
export const MODULE_LABELS: Record<AppModule, string> = {
    get SALA() { return tr('Sala', 'Sala'); },
    get ONLINE() { return tr('Online', 'Online'); },
    get LOYALTY() { return tr('Tessere fedeltà', 'Loyalty cards'); },
    get AI() { return tr('AI', 'AI'); },
};

export const MODULE_DESCRIPTIONS: Record<AppModule, string> = {
    get SALA() { return tr('Tavoli, ordini al tavolo, cassa, camerieri, stampanti e app di sala.', 'Tables, table ordering, till, waiters, printers and the floor app.'); },
    get ONLINE() { return tr('Pagamenti online, prenotazioni, asporto e consegne a domicilio.', 'Online payments, reservations, takeaway and home delivery.'); },
    get LOYALTY() { return tr('Tessere fedeltà a punti per i tuoi clienti.', 'Points-based loyalty cards for your customers.'); },
    get AI() { return tr('Riepiloghi, consigli sul menu e testi scritti dall’AI.', 'Summaries, menu tips and AI-written copy.'); },
};

export const PLAN_LABELS: Record<PlanCode, string> = {
    get FREE() { return tr('Gratuito', 'Free'); },
    get BASE() { return tr('Base', 'Base'); },
    get SALA() { return tr('Sala', 'Sala'); },
    get COMPLETO() { return tr('Completo', 'Complete'); },
    get CUSTOM() { return tr('Su misura', 'Custom'); },
};

export interface Entitlements {
    plan: PlanCode;
    modules: AppModule[];
    trial: boolean;
    /** Fine della prova o dell'abbonamento, ISO-8601; null = nessuna scadenza. */
    endsAt: string | null;
    /**
     * Fino a quando il piano Base è gratis, ISO-8601. Assente o null = nessuna data da mostrare (locale già iscritto
     * prima dei 6 mesi gratuiti, o con un pacchetto a pagamento).
     */
    baseFreeUntil?: string | null;
    /** Base da pagare (mesi gratuiti finiti, o Base pagato e poi scaduto): solo un avviso, nessuna funzione si spegne. */
    baseDue?: boolean;
}

/**
 * Finché il backend non risponde (o è una versione senza pacchetti) si considera tutto attivo: i blocchi veri
 * li fa comunque il server, qui si decide solo cosa mostrare.
 */
export const ALL_ENTITLEMENTS: Entitlements = { plan: 'COMPLETO', modules: ALL_MODULES, trial: false, endsAt: null };

const isModuleList = (x: unknown): x is AppModule[] => Array.isArray(x) && x.every(m => typeof m === 'string');

/** Pacchetto del locale dell'utente autenticato. */
export const getEntitlementsApi = async (): Promise<Entitlements> => {
    try {
        const body: any = (await instance.get('/api/entitlements')).data;
        if (body && isModuleList(body.modules) && typeof body.plan === 'string') {
            return {
                plan: body.plan, modules: body.modules, trial: !!body.trial, endsAt: body.endsAt ?? null,
                baseFreeUntil: body.baseFreeUntil, baseDue: !!body.baseDue,
            };
        }
    } catch {
        // backend non raggiungibile o senza pacchetti
    }
    return ALL_ENTITLEMENTS;
};

const publicCache = new Map<string, Promise<AppModule[]>>();

/** Moduli attivi di un locale, per il menu pubblico (una sola richiesta per locale a pagina). */
export const getVenueModules = (localname: string): Promise<AppModule[]> => {
    const key = localname.toLowerCase();
    let p = publicCache.get(key);
    if (!p) {
        p = clientInstance.get(`/api/public/entitlements/${encodeURIComponent(localname)}`)
            .then(r => {
                const body: any = r.data;
                return isModuleList(body?.modules) ? body.modules : ALL_MODULES;
            })
            .catch(() => {
                // errore o sito ancora protetto (401 prima della password): non si ricorda, si richiede dopo lo sblocco
                publicCache.delete(key);
                return ALL_MODULES;
            });
        publicCache.set(key, p);
    }
    return p;
};

/** Codice dell'errore 403 con cui il server rifiuta una funzione che il locale non ha (o non ha più). */
export const MODULE_NOT_ACTIVE = 'MODULE_NOT_ACTIVE';
const MODULE_OFF_EVENT = 'dineup:module-off';

/*
 * Una pagina del cliente può restare aperta a lungo: se intanto il locale perde un modulo lo dice il primo rifiuto del
 * server, e carrello, checkout e pagine del tavolo passano subito all'avviso OrdersClosed. Il testo del server parla
 * di pacchetto: si sostituisce qui, così al cliente non arriva mai il motivo.
 */
[instance, clientInstance].forEach(i => i.interceptors.response.use(r => r, error => {
    const body = error?.response?.data;
    if (body?.error === MODULE_NOT_ACTIVE && error.config?.url?.includes('/api/public/')) {
        body.message = 'In questo momento il locale non accetta ordini online';
        publicCache.forEach((p, key) => publicCache.set(key, p.then(list => list.filter(m => m !== body.module))));
        window.dispatchEvent(new CustomEvent(MODULE_OFF_EVENT, { detail: body.module }));
    }
    return Promise.reject(error);
}));

/** Moduli attivi del locale nell'URL. loaded = false finché non arriva la risposta (nel frattempo tutto attivo). */
export const useVenueModules = (): { loaded: boolean; has: (m: AppModule) => boolean } => {
    const { localname } = useParams();
    const [modules, setModules] = useState<AppModule[] | null>(null);

    useEffect(() => {
        if (!localname) return;
        let cancelled = false;
        setModules(null);
        getVenueModules(localname).then(m => { if (!cancelled) setModules(m); });
        return () => { cancelled = true; };
    }, [localname]);

    useEffect(() => {
        const off = (e: Event) => setModules(prev => (prev ?? ALL_MODULES).filter(m => m !== (e as CustomEvent).detail));
        window.addEventListener(MODULE_OFF_EVENT, off);
        return () => window.removeEventListener(MODULE_OFF_EVENT, off);
    }, []);

    return { loaded: modules !== null, has: m => modules === null || modules.includes(m) };
};

/**
 * true se dal menu pubblico si può ordinare: al tavolo serve il modulo Sala, altrimenti (asporto e domicilio)
 * il modulo Online. Senza, il menu è di sola consultazione. I camerieri ordinano sempre dalla loro area.
 */
export const useCanOrder = (): { loaded: boolean; canOrder: boolean } => {
    const { loaded, has } = useVenueModules();
    if (window.location.pathname.toLowerCase().startsWith('/waiters/')) return { loaded: true, canOrder: true };
    const atTable = !!localStorage.getItem('rf_table_id');
    return { loaded, canOrder: has(atTable ? 'SALA' : 'ONLINE') };
};
