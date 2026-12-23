import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useT } from '../uiLang';

/** Esito minimo delle chiamate: va bene sia per l'API del titolare sia per quella del superadmin. */
export interface SitePasswordResult {
    ok: boolean;
    protected?: boolean;
    message?: string | null;
}

interface Props {
    load: () => Promise<SitePasswordResult>;
    save: (password: string) => Promise<SitePasswordResult>;
    clear: () => Promise<SitePasswordResult>;
    /** Testo sotto il titolo; di default spiega cosa vede il cliente. */
    hint?: string;
}

const MIN_LENGTH = 4;

/**
 * "Sito protetto da password": imposta una nuova password (salvata solo come hash, mai mostrata) o la rimuove.
 * Con la password il sito pubblico mostra la schermata "Anteprima riservata" e non viene indicizzato.
 */
const SitePasswordControl: React.FC<Props> = ({ load, save, clear, hint }) => {
    const t = useT();
    const [isProtected, setIsProtected] = useState<boolean | null>(null);
    const [editing, setEditing] = useState(false);
    const [password, setPassword] = useState('');
    const [visible, setVisible] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);

    useEffect(() => {
        let alive = true;
        load().then(res => {
            if (!alive) return;
            if (res.ok) setIsProtected(!!res.protected);
            else setError(res.message || t('Impossibile leggere l’impostazione.', 'Could not read the setting.'));
        });
        return () => { alive = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.trim().length < MIN_LENGTH) {
            setError(t(`La password deve avere almeno ${MIN_LENGTH} caratteri.`, `The password must be at least ${MIN_LENGTH} characters long.`));
            return;
        }
        setBusy(true);
        setError(null);
        const res = await save(password);
        setBusy(false);
        if (res.ok) {
            setIsProtected(true);
            setEditing(false);
            setPassword('');
            setInfo(t('Password salvata. Chi la conosce può vedere il sito per 12 ore per volta.', 'Password saved. Anyone who knows it can view the site for 12 hours at a time.'));
        } else {
            setError(res.message || t('Salvataggio non riuscito.', 'Save failed.'));
        }
    };

    const remove = async () => {
        setBusy(true);
        setError(null);
        const res = await clear();
        setBusy(false);
        if (res.ok) {
            setIsProtected(false);
            setEditing(false);
            setInfo(t('Password rimossa: il sito è di nuovo pubblico.', 'Password removed: the site is public again.'));
        } else {
            setError(res.message || t('Operazione non riuscita.', 'Operation failed.'));
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="font-semibold text-gray-800">{t('Sito protetto da password', 'Password-protected site')}</p>
                    <p className="text-sm text-gray-500">
                        {hint ?? t('Chi apre il sito vede la schermata “Anteprima riservata” e deve inserire la password. Utile per demo e siti non ancora pubblicati.', 'Visitors see the “Private preview” screen and must enter the password. Useful for demos and sites not yet published.')}
                    </p>
                </div>
                {isProtected !== null && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${isProtected ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
                        {isProtected ? t('Protetto', 'Protected') : t('Pubblico', 'Public')}
                    </span>
                )}
            </div>

            {isProtected === null && !error && <p className="text-sm text-gray-400">{t('Caricamento…', 'Loading…')}</p>}

            {isProtected !== null && !editing && (
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setEditing(true); setInfo(null); setError(null); }} disabled={busy}
                            className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-50">
                        {isProtected ? t('Cambia password', 'Change password') : t('Imposta password', 'Set password')}
                    </button>
                    {isProtected && (
                        <button type="button" onClick={remove} disabled={busy}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
                            {busy ? t('Rimozione…', 'Removing…') : t('Rimuovi password', 'Remove password')}
                        </button>
                    )}
                </div>
            )}

            {editing && (
                <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1">
                        <input
                            type={visible ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={password}
                            onChange={e => { setPassword(e.target.value); setError(null); }}
                            placeholder={t('Nuova password', 'New password')}
                            maxLength={72}
                            autoFocus
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:border-gray-500 focus:outline-none"
                        />
                        <button type="button" onClick={() => setVisible(v => !v)}
                                className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-gray-400 hover:text-gray-700"
                                aria-label={visible ? t('Nascondi password', 'Hide password') : t('Mostra password', 'Show password')}>
                            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                    <button type="submit" disabled={busy || !password}
                            className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-50">
                        {busy ? t('Salvataggio…', 'Saving…') : t('Salva', 'Save')}
                    </button>
                    <button type="button" onClick={() => { setEditing(false); setPassword(''); setError(null); }}
                            className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100">
                        {t('Annulla', 'Cancel')}
                    </button>
                </form>
            )}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {info && !error && <p className="text-sm text-green-700">{info}</p>}
        </div>
    );
};

export default SitePasswordControl;
