import type { AxiosInstance } from 'axios';

/**
 * Sito del locale protetto da password ("anteprima riservata", es. il locale demo).
 *
 * Il server risponde 401 {code: "SITE_LOCKED"} alle chiamate pubbliche del locale finché il client non invia
 * nell'header X-Site-Access il token ottenuto con la password (POST /api/public/site-access/{localname}, 12 ore).
 * Il token resta in sessionStorage per locale; l'header lo aggiungono gli interceptor di axios (installSiteAccess).
 */

export const SITE_ACCESS_HEADER = 'X-Site-Access';
export const SITE_LOCKED_CODE = 'SITE_LOCKED';
/** Evento lanciato su window quando una chiamata pubblica risponde SITE_LOCKED (detail: nessuno). */
export const SITE_LOCKED_EVENT = 'dineup:site-locked';

const storageKey = (localname: string) => `rf_site_access_${localname.toLowerCase()}`;

/** Locale del sito aperto in questa scheda: il token va solo con le sue chiamate pubbliche. */
let activeVenue: string | null = null;

export const setSiteAccessVenue = (localname: string | null) => {
    activeVenue = localname || null;
};

export const getSiteAccessToken = (localname: string): string | null => {
    try {
        const raw = sessionStorage.getItem(storageKey(localname));
        if (!raw) return null;
        const { token, expiresAt } = JSON.parse(raw) as { token?: string; expiresAt?: string };
        if (!token) return null;
        if (expiresAt && Date.parse(expiresAt) <= Date.now()) {
            sessionStorage.removeItem(storageKey(localname));
            return null;
        }
        return token;
    } catch {
        return null;
    }
};

export const saveSiteAccessToken = (localname: string, token: string, expiresAt?: string) => {
    try {
        sessionStorage.setItem(storageKey(localname), JSON.stringify({ token, expiresAt }));
    } catch { /* storage non disponibile: il token vale solo finché la pagina resta aperta */ }
};

export const clearSiteAccessToken = (localname: string) => {
    try { sessionStorage.removeItem(storageKey(localname)); } catch { /* ignore */ }
};

const isPublicCall = (url?: string) => !!url && url.includes('/api/public/') && !url.includes('/api/public/site-access/');

/** Aggiunge l'header X-Site-Access alle chiamate pubbliche e segnala le risposte SITE_LOCKED. */
export const installSiteAccess = (axiosInstance: AxiosInstance) => {
    axiosInstance.interceptors.request.use(config => {
        if (activeVenue && isPublicCall(config.url)) {
            const token = getSiteAccessToken(activeVenue);
            if (token) config.headers[SITE_ACCESS_HEADER] = token;
        }
        return config;
    });
    axiosInstance.interceptors.response.use(response => response, error => {
        if (error?.response?.status === 401 && error?.response?.data?.code === SITE_LOCKED_CODE) {
            // token assente, scaduto o di una password cambiata: si richiede la password
            if (activeVenue) clearSiteAccessToken(activeVenue);
            window.dispatchEvent(new CustomEvent(SITE_LOCKED_EVENT));
        }
        return Promise.reject(error);
    });
};
