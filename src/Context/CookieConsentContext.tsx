import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAnalyticsConsent } from '../Utilities/analytics';

// Bump when the cookie policy changes — forces users to re-consent.
// 2 = Google Analytics (dicembre 2026)
export const CONSENT_VERSION = 2;
const STORAGE_KEY = 'cookieConsent';
/** La scelta vale 12 mesi (come scritto nella cookie policy), poi il banner si ripresenta */
const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export type ConsentCategory = 'necessary' | 'functional' | 'analytics' | 'marketing';

export type ConsentState = {
    necessary: true;
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
};

type StoredConsent = {
    version: number;
    timestamp: string;
    state: ConsentState;
};

type CookieConsentContextType = {
    hasDecided: boolean;
    state: ConsentState;
    bannerVisible: boolean;
    preferencesOpen: boolean;
    acceptAll: () => void;
    rejectAll: () => void;
    savePreferences: (partial: Omit<ConsentState, 'necessary'>) => void;
    openPreferences: () => void;
    closePreferences: () => void;
    reopenBanner: () => void;
};

const DEFAULT_STATE: ConsentState = {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
};

const CookieConsentContext = createContext<CookieConsentContextType | null>(null);

const readStored = (): StoredConsent | null => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as StoredConsent;
        if (parsed.version !== CONSENT_VERSION) return null;
        const at = Date.parse(parsed.timestamp);
        if (!Number.isFinite(at) || Date.now() - at > CONSENT_MAX_AGE_MS) return null;
        return parsed;
    } catch {
        return null;
    }
};

const writeStored = (state: ConsentState) => {
    const payload: StoredConsent = {
        version: CONSENT_VERSION,
        timestamp: new Date().toISOString(),
        state,
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch { /* storage non disponibile: la scelta vale solo per questa visita */ }
};

export const CookieConsentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [stored, setStored] = useState<StoredConsent | null>(() => readStored());
    const [preferencesOpen, setPreferencesOpen] = useState(false);

    const persist = useCallback((next: ConsentState) => {
        writeStored(next);
        setStored({ version: CONSENT_VERSION, timestamp: new Date().toISOString(), state: next });
    }, []);

    const acceptAll = useCallback(() => {
        // Oggi c'è solo la categoria analitica: le altre restano spente
        persist({ necessary: true, functional: false, analytics: true, marketing: false });
        setPreferencesOpen(false);
    }, [persist]);

    const rejectAll = useCallback(() => {
        persist({ necessary: true, functional: false, analytics: false, marketing: false });
        setPreferencesOpen(false);
    }, [persist]);

    const savePreferences = useCallback((partial: Omit<ConsentState, 'necessary'>) => {
        persist({ necessary: true, ...partial });
        setPreferencesOpen(false);
    }, [persist]);

    const openPreferences = useCallback(() => setPreferencesOpen(true), []);
    const closePreferences = useCallback(() => setPreferencesOpen(false), []);
    const reopenBanner = useCallback(() => {
        try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage non disponibile */ }
        setStored(null);
    }, []);

    // Google Analytics solo con il consenso ai cookie analitici; senza una scelta resta spento
    useEffect(() => {
        setAnalyticsConsent(stored?.state.analytics === true);
    }, [stored]);

    // Broadcast consent changes so listeners (e.g. analytics loaders) can react.
    useEffect(() => {
        if (!stored) return;
        window.dispatchEvent(new CustomEvent('cookieconsent:change', { detail: stored.state }));
    }, [stored]);

    const value = useMemo<CookieConsentContextType>(() => ({
        hasDecided: stored !== null,
        state: stored?.state ?? DEFAULT_STATE,
        bannerVisible: stored === null,
        preferencesOpen,
        acceptAll,
        rejectAll,
        savePreferences,
        openPreferences,
        closePreferences,
        reopenBanner,
    }), [stored, preferencesOpen, acceptAll, rejectAll, savePreferences, openPreferences, closePreferences, reopenBanner]);

    return (
        <CookieConsentContext.Provider value={value}>
            {children}
        </CookieConsentContext.Provider>
    );
};

export const useCookieConsent = (): CookieConsentContextType => {
    const ctx = useContext(CookieConsentContext);
    if (!ctx) throw new Error('useCookieConsent must be used inside CookieConsentProvider');
    return ctx;
};

// Convenience hook for gating a feature on a specific category.
export const useConsentFor = (category: ConsentCategory): boolean => {
    const { state, hasDecided } = useCookieConsent();
    if (category === 'necessary') return true;
    return hasDecided && state[category];
};
