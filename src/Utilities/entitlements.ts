import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { clientInstance, instance } from './api';
import { tr } from '../uiLang';

/** Moduli vendibili (stessi nomi del backend, AppModule). */
export type AppModule = 'SALA' | 'ONLINE' | 'LOYALTY' | 'AI';
export type PlanCode = 'FREE' | 'SALA' | 'COMPLETO' | 'CUSTOM';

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
            return { plan: body.plan, modules: body.modules, trial: !!body.trial, endsAt: body.endsAt ?? null };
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
