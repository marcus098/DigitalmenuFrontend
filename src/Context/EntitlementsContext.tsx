import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ALL_ENTITLEMENTS, AppModule, Entitlements, getEntitlementsApi } from '../Utilities/entitlements';
import { useLoginContext } from './LoginContext';

interface EntitlementsContextType extends Entitlements {
    /** false finché il pacchetto non è stato letto dal server (nel frattempo tutto risulta attivo). */
    loaded: boolean;
    has: (module: AppModule) => boolean;
    /** true se almeno uno dei moduli è attivo; lista vuota o assente = funzione di base, sempre disponibile. */
    hasAny: (modules?: AppModule[]) => boolean;
}

const EntitlementsContext = createContext<EntitlementsContextType>({
    ...ALL_ENTITLEMENTS, loaded: false, has: () => true, hasAny: () => true,
});

export const useEntitlements = () => useContext(EntitlementsContext);

/** Pacchetto e moduli del locale dell'utente: letti una volta dopo il login. */
export const EntitlementsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, isSuperadmin } = useLoginContext();
    const [entitlements, setEntitlements] = useState<Entitlements>(ALL_ENTITLEMENTS);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (!user || isSuperadmin) return;
        let cancelled = false;
        getEntitlementsApi().then(e => {
            if (cancelled) return;
            setEntitlements(e);
            setLoaded(true);
        });
        return () => { cancelled = true; };
    }, [user?.idAgency, isSuperadmin]);

    const has = useCallback((m: AppModule) => entitlements.modules.includes(m), [entitlements]);
    const hasAny = useCallback(
        (modules?: AppModule[]) => !modules || modules.length === 0 || modules.some(m => entitlements.modules.includes(m)),
        [entitlements]);

    const value = useMemo(() => ({ ...entitlements, loaded, has, hasAny }), [entitlements, loaded, has, hasAny]);
    return <EntitlementsContext.Provider value={value}>{children}</EntitlementsContext.Provider>;
};
