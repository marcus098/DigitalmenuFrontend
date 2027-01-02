import React, { useMemo } from 'react';
import type { CategoryDto } from '../../types';
import { useMenuLook } from '../../Components/Client/MenuThemeProvider';
import { D, NomeLargo } from './comuni';
import { SitoKey } from './elenco';
import { maiolica } from './maioliche';
import './testata.css';
import { useVenueOptions } from '../venueOptions';

const DISEGNI: Record<SitoKey, string[]> = {
    tribunali: ['pizza'], marea: ['polpo'], brace: ['tomahawk'], bancone: ['cornetto', 'caffe', 'spritz'], cambio: ['mescita'], maiolica: ['limoni'], ortica: ['ortica'],
};

/** Prima pagina del menù negli stili d'autore: la stessa mano del sito (nome a tutta larghezza e disegno), poi le portate in grande. */
const TestataMenu: React.FC<{ k: SitoKey; nome: string; motto?: string; indirizzo?: string }> = ({ k, nome, motto, indirizzo }) => {
    const t = useMenuLook();
    const { light, drawing } = useVenueOptions();
    const disegni = k === 'tribunali' && drawing ? [drawing] : DISEGNI[k];
    const m = useMemo(() => (k === 'maiolica' ? maiolica(nome, { fondo: t.bg, a: t.accent, b: t.bg, c: t.secondary, bianco: '#fdfdf8' })[0] : undefined), [k, nome, t.bg, t.accent, t.secondary]);
    return (
        <header className={`sd tm tm-${k} ${light ? 'chiaro' : ''}`} style={m ? { ['--m1' as any]: m } : undefined}>
            {disegni.map((d, i) => <img key={d} className={`tm-disegno d${i}`} src={D(d)} alt="" />)}
            <NomeLargo nome={nome} perRiga={[k === 'brace' ? 8 : 10, 20]} altezza={k === 'brace' ? 0.24 : 0.22} />
            {motto && <p className="tm-motto">{motto}</p>}
            {indirizzo && <p className="tm-dove">{indirizzo}</p>}
        </header>
    );
};

export const Portate: React.FC<{ categorie: CategoryDto[]; onApri: (id: number) => void }> = ({ categorie, onApri }) => (
    <ol className="tm-portate">
        {[...categorie].filter(c => c.id > 0 && c.available).sort((a, b) => a.progressiveNumber - b.progressiveNumber).map(c => (
            <li key={c.id}>
                <button type="button" className="menu-focus" onClick={() => onApri(c.id)}>
                    <span><strong className="menu-h">{c.name}</strong>{c.description && <small>{c.description}</small>}</span>
                    {!!c.products?.length && <b aria-hidden="true">{c.products.length}</b>}
                </button>
            </li>
        ))}
    </ol>
);

/** Testata e portate in un solo pezzo caricato quando serve. */
const Apertura: React.FC<{ k: SitoKey; nome: string; motto?: string; indirizzo?: string }> = TestataMenu;
export default Apertura;
