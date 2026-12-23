import React, { useEffect } from 'react';
import { isStaleBundleError, reloadForNewVersion } from '../Utilities/staleBundle';
import { useT } from '../uiLang';

type Props = {
    error: unknown;
    resetError: () => void;
};

const ErrorFallback: React.FC<Props> = ({ error, resetError }) => {
    // Versione vecchia della pagina dopo un aggiornamento: si ricarica da sola
    const stale = isStaleBundleError(error);
    const t = useT();
    useEffect(() => { if (stale) reloadForNewVersion(); }, [stale]);
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
            <div className="max-w-md text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl text-orange-600">
                    !
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{t('Qualcosa è andato storto', 'Something went wrong')}</h1>
                <p className="mt-3 text-sm text-slate-600">
                    {stale
                        ? t('È disponibile una versione aggiornata: ricarica la pagina per continuare.', 'An updated version is available: reload the page to continue.')
                        : t('Si è verificato un errore imprevisto. Il nostro team è stato avvisato automaticamente.', 'An unexpected error occurred. Our team has been notified automatically.')}
                </p>
                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={resetError}
                        className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                    >
                        {t('Riprova', 'Try again')}
                    </button>
                    <button
                        type="button"
                        onClick={() => window.location.assign('/')}
                        className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                        {t('Torna alla home', 'Back to home')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ErrorFallback;
