import React from 'react';
import { setUiLang, useUiLang, type UiLang } from '../uiLang';

/** Selettore IT · EN della lingua dell'interfaccia (dashboard, Sala, login). Salvato nel browser. */
const UiLangToggle: React.FC<{ className?: string; dark?: boolean }> = ({ className = '', dark = false }) => {
    const lang = useUiLang();
    return (
        <div role="group" aria-label={lang === 'en' ? 'Language' : 'Lingua'}
             className={`inline-flex items-center rounded-full p-0.5 text-xs font-bold ${dark ? 'bg-white/10' : 'bg-slate-100'} ${className}`}>
            {(['it', 'en'] as UiLang[]).map(l => (
                <button
                    key={l}
                    type="button"
                    lang={l}
                    aria-pressed={lang === l}
                    aria-label={l === 'en' ? 'English' : 'Italiano'}
                    onClick={() => setUiLang(l)}
                    className={`min-w-[34px] rounded-full px-2 py-1 transition ${
                        lang === l
                            ? (dark ? 'bg-white text-slate-900' : 'bg-white text-slate-900 shadow-sm')
                            : (dark ? 'text-white/70 hover:text-white' : 'text-slate-500 hover:text-slate-800')
                    }`}
                >
                    {l.toUpperCase()}
                </button>
            ))}
        </div>
    );
};

export default UiLangToggle;
