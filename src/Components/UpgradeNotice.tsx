import React from 'react';
import { Lock } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { AppModule, MODULE_DESCRIPTIONS, MODULE_LABELS } from '../Utilities/entitlements';
import { CONTACT_EMAIL } from '../Landing/brand';
import { useT } from '../uiLang';

/** Mostrato al posto di una pagina il cui modulo non è nel pacchetto del locale. */
const UpgradeNotice: React.FC<{ modules: AppModule[]; isAdmin: boolean }> = ({ modules, isAdmin }) => {
    const { localname } = useParams();
    const t = useT();
    const names = modules.map(m => MODULE_LABELS[m]);
    const label = names.length > 1 ? `${names.slice(0, -1).join(', ')} ${t('o', 'or')} ${names[names.length - 1]}` : names[0];

    return (
        <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-gray-900">{t('Questa sezione non è nel tuo pacchetto', 'This section is not in your plan')}</h1>
            <p className="mt-2 text-sm text-gray-600">
                {t('Per usarla serve il modulo', 'To use it you need the')} <strong>{label}</strong>{t('.', ' module.')}
            </p>
            <ul className="mt-4 space-y-1 text-left text-sm text-gray-600">
                {modules.map(m => (
                    <li key={m}><strong className="text-gray-800">{MODULE_LABELS[m]}:</strong> {MODULE_DESCRIPTIONS[m]}</li>
                ))}
            </ul>
            {isAdmin ? (
                <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Attivazione modulo ${label} (${localname ?? ''})`)}`}
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                >
                    {t('Chiedi l’attivazione', 'Request activation')}
                </a>
            ) : (
                <p className="mt-6 text-sm text-gray-500">{t('Chiedi al titolare del locale di attivarla.', 'Ask the venue owner to activate it.')}</p>
            )}
            <div className="mt-4">
                <Link to={`/${localname}/Dashboard/Home`} className="text-sm font-semibold text-primary-600 hover:underline">
                    {t('Torna alla Home', 'Back to Home')}
                </Link>
            </div>
        </div>
    );
};

export default UpgradeNotice;
