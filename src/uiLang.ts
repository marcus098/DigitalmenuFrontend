import { useCallback, useSyncExternalStore } from 'react';

/**
 * Lingua dell'interfaccia di lavoro (dashboard, app DineUp Sala, rider, login e registrazione).
 * Non riguarda il menu dei clienti (Client/menuI18n.ts) né il sito vetrina (Landing/lang.ts, dall'indirizzo).
 *
 * Scelta salvata nel browser (localStorage "dineup.uiLang"); senza una scelta: italiano se il browser è in
 * italiano, altrimenti inglese. Il sito vetrina in inglese (/en) la imposta a "en" se non è mai stata scelta.
 *
 * Uso nei componenti:
 *   const t = useT();
 *   <h1>{t('Prodotti', 'Products')}</h1>
 *   toast(t(`Ordine ${n} inviato`, `Order ${n} sent`))
 * Date e numeri: useUiLocale() → "it-IT" | "en-GB".
 */
export type UiLang = 'it' | 'en';

const KEY = 'dineup.uiLang';
const listeners = new Set<() => void>();

function stored(): UiLang | null {
    try {
        const v = localStorage.getItem(KEY);
        return v === 'it' || v === 'en' ? v : null;
    } catch {
        return null;
    }
}

function detect(): UiLang {
    const nav = typeof navigator !== 'undefined' ? (navigator.languages?.[0] ?? navigator.language ?? 'it') : 'it';
    return nav.toLowerCase().startsWith('it') ? 'it' : 'en';
}

let current: UiLang = stored() ?? detect();

export const getUiLang = (): UiLang => current;

export function setUiLang(lang: UiLang) {
    try { localStorage.setItem(KEY, lang); } catch { /* navigazione privata: vale solo per questa visita */ }
    if (lang === current) return;
    current = lang;
    listeners.forEach(l => l());
}

/** Imposta la lingua solo se l'utente non l'ha mai scelta (es. arrivo dal sito in inglese). */
export function suggestUiLang(lang: UiLang) {
    if (stored() === null && lang !== current) {
        current = lang;
        listeners.forEach(l => l());
    }
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useUiLang = (): UiLang => useSyncExternalStore(subscribe, getUiLang, getUiLang);

export const useUiLocale = (): 'it-IT' | 'en-GB' => (useUiLang() === 'en' ? 'en-GB' : 'it-IT');

/** t(italiano, inglese): restituisce il testo nella lingua dell'interfaccia. */
export function useT() {
    const lang = useUiLang();
    return useCallback((it: string, en: string) => (lang === 'en' ? en : it), [lang]);
}

/** Per codice fuori dai componenti (utility, messaggi di notifica): legge la lingua corrente. */
export const tr = (it: string, en: string) => (current === 'en' ? en : it);
