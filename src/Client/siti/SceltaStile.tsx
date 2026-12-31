import React from 'react';
import { Check } from 'lucide-react';
import { useT, useUiLang } from '../../uiLang';
import { SITI_INFO, SitoInfo, SitoKey } from './elenco';
import './scelta.css';

const img = (k: string) => `/landing/stili/anteprime/${k}.webp`;

/**
 * Vetrina dei siti d'autore per la dashboard: schermate vere (fatte senza foto, solo nome e menù),
 * che scorrono quando ci si passa sopra. `striscia`: versione compatta in orizzontale per Gestione menù.
 */
const SceltaStile: React.FC<{ attivo?: string; onScegli: (k: SitoKey) => void; striscia?: boolean; locali?: string }> = ({ attivo, onScegli, striscia, locali }) => {
    const t = useT();
    const en = useUiLang() === 'en' ? 1 : 0;
    const lista: SitoInfo[] = locali && locali !== 'all' ? [...SITI_INFO].sort((a, b) => Number(b.locali.includes(locali)) - Number(a.locali.includes(locali))) : SITI_INFO;
    return (
        <ul className={`scelta ${striscia ? 'scelta-striscia' : ''}`}>
            {lista.map(s => {
                const mio = attivo === s.key;
                return (
                    <li key={s.key} className={mio ? 'scelto' : ''}>
                        <button type="button" onClick={() => onScegli(s.key)} aria-pressed={mio} aria-label={`${s.nome}, ${s.per[en]}`}>
                            <span className="scelta-foto" aria-hidden="true">
                                <img className="scelta-sito" src={img(s.key)} alt="" width={640} height={2000} loading="lazy" />
                                <img className="scelta-tel" src={img(`${s.key}-tel`)} alt="" width={240} height={519} loading="lazy" />
                            </span>
                            <span className="scelta-testo">
                                <span className="scelta-nome"><strong>{s.nome}</strong>{mio && <em><Check className="w-3.5 h-3.5" /> {t('In uso', 'In use')}</em>}</span>
                                <span className="scelta-per">{s.per[en]}</span>
                                {!striscia && <span className="scelta-effetto">{s.effetto[en]}</span>}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
};
export default SceltaStile;
