import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { getToken, previewSiteAccessApi, unlockSiteApi } from '../Utilities/api';
import {
    SITE_LOCKED_EVENT,
    getSiteAccessToken,
    saveSiteAccessToken,
    setSiteAccessVenue,
} from '../Utilities/siteAccess';

/**
 * Sito del locale protetto da password: finché il server risponde SITE_LOCKED mostra la schermata
 * "Anteprima riservata" al posto del sito; con la password giusta salva il token e ricarica il sito.
 * Su un locale protetto la pagina non va indicizzata (meta robots noindex).
 */
const SiteAccessGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { localname = '' } = useParams<{ localname: string }>();
    // il locale va impostato prima che i figli facciano le prime chiamate
    setSiteAccessVenue(localname);

    const [locked, setLocked] = useState(false);
    // cambia dopo lo sblocco: i figli si rimontano e ricaricano i dati con il token
    const [generation, setGeneration] = useState(0);
    const isProtectedVenue = locked || !!getSiteAccessToken(localname);

    useEffect(() => {
        setSiteAccessVenue(localname);
        return () => setSiteAccessVenue(null);
    }, [localname]);

    useEffect(() => {
        const onLocked = () => setLocked(true);
        window.addEventListener(SITE_LOCKED_EVENT, onLocked);
        return () => window.removeEventListener(SITE_LOCKED_EVENT, onLocked);
    }, []);

    useNoIndex(isProtectedVenue);

    if (locked) {
        return (
            <SiteLockedScreen
                localname={localname}
                onUnlocked={() => {
                    setLocked(false);
                    setGeneration(g => g + 1);
                }}
            />
        );
    }
    return <React.Fragment key={generation}>{children}</React.Fragment>;
};

/** <meta name="robots" content="noindex"> finché active è true (poi torna il valore di prima). */
const useNoIndex = (active: boolean) => {
    useEffect(() => {
        if (!active) return;
        let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
        const created = !meta;
        const previous = meta?.getAttribute('content') ?? null;
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'robots');
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', 'noindex, nofollow');
        return () => {
            if (created) meta?.remove();
            else if (previous !== null) meta?.setAttribute('content', previous);
        };
    }, [active]);
};

const SiteLockedScreen: React.FC<{ localname: string; onUnlocked: () => void }> = ({ localname, onUnlocked }) => {
    const [password, setPassword] = useState('');
    const [visible, setVisible] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    // Titolare, staff o superadmin collegati: si entra senza password (es. anteprima in "Personalizza aspetto")
    const [checkingStaff, setCheckingStaff] = useState(() => !!getToken());

    useEffect(() => {
        if (!checkingStaff) return;
        let alive = true;
        previewSiteAccessApi(localname).then(res => {
            if (!alive) return;
            if (res.success && res.data?.token) {
                saveSiteAccessToken(localname, res.data.token, res.data.expiresAt);
                onUnlocked();
            } else {
                setCheckingStaff(false);
            }
        }).catch(() => { if (alive) setCheckingStaff(false); });
        return () => { alive = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const previousTitle = document.title;
        document.title = 'Anteprima riservata';
        inputRef.current?.focus();
        return () => { document.title = previousTitle; };
    }, []);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password || busy) return;
        setBusy(true);
        setError(null);
        const res = await unlockSiteApi(localname, password);
        setBusy(false);
        if (res.success && res.data?.token) {
            saveSiteAccessToken(localname, res.data.token, res.data.expiresAt);
            onUnlocked();
            return;
        }
        setPassword('');
        inputRef.current?.focus();
        if (res.status === 401) setError('Password non corretta. Riprova.');
        else if (res.status === 429) setError('Troppi tentativi. Riprova tra qualche minuto.');
        else if (res.status === 404) setError('Questo locale non esiste.');
        else if (res.status === -1) setError('Server non raggiungibile. Controlla la connessione.');
        else setError('Non è stato possibile verificare la password. Riprova.');
    };

    // mentre si verifica lo staff niente modulo (eviterebbe un lampo della schermata password)
    if (checkingStaff) return <div className="min-h-screen bg-[#0b0b0c]" aria-busy="true" />;

    return (
        <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-10 text-white"
             style={{ backgroundImage: 'radial-gradient(ellipse at top, rgba(249,115,22,0.14), transparent 60%)' }}>
            <main className="w-full max-w-sm">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl backdrop-blur">
                    <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary-500/15 text-primary-400">
                        <Lock className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-center text-2xl font-semibold tracking-tight">Anteprima riservata</h1>
                    <p className="mt-2 text-center text-sm leading-relaxed text-neutral-400">
                        Questo sito è un’anteprima non ancora pubblica. Inserisci la password che ti è stata
                        comunicata per visualizzarlo.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-3" noValidate>
                        <label htmlFor="site-password" className="sr-only">Password</label>
                        <div className="relative">
                            <input
                                id="site-password"
                                ref={inputRef}
                                type={visible ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={password}
                                onChange={e => { setPassword(e.target.value); if (error) setError(null); }}
                                placeholder="Password"
                                aria-invalid={!!error}
                                aria-describedby={error ? 'site-password-error' : undefined}
                                className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 pr-11 text-base text-white placeholder:text-neutral-500 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
                            />
                            <button
                                type="button"
                                onClick={() => setVisible(v => !v)}
                                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-neutral-400 hover:text-white"
                                aria-label={visible ? 'Nascondi password' : 'Mostra password'}
                            >
                                {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        {error && (
                            <p id="site-password-error" role="alert" className="text-sm text-red-400">{error}</p>
                        )}
                        <button
                            type="submit"
                            disabled={!password || busy}
                            className="w-full rounded-xl bg-primary-500 px-4 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {busy ? 'Verifica in corso…' : 'Entra'}
                        </button>
                    </form>
                </div>
                <p className="mt-6 flex items-center justify-center gap-2 text-xs text-neutral-500">
                    <img src="/brand/dineup-symbol-white.svg" alt="" className="h-4 w-4 opacity-60" />
                    Realizzato con DineUp
                </p>
            </main>
        </div>
    );
};

export default SiteAccessGate;
