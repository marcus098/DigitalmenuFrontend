import React from 'react';
import { SitoProps, useSito, Sito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './marea.css';

/**
 * Ogni lettera si allarga e si stringe a turno (carattere a larghezza variabile): il nome respira come un'onda.
 * Su ogni riga ci sono onde intere: mentre una lettera si allarga un'altra si stringe e la riga resta larga uguale.
 */
const onda = (testo: string) => {
    const l = Array.from(testo), onde = Math.max(1, Math.round(l.length / 9));
    return l.map((c, i) => <span key={i} className="ma-l" style={{ ['--f' as any]: ((i * onde) / l.length).toFixed(3) }}>{c === ' ' ? ' ' : c}</span>);
};
const PER_RIGA: [number, number] = [8, 14];

/** Lo stesso quadro due volte: blu su bianco sopra il pelo dell'acqua, bianco su blu sotto. */
const Quadro: React.FC<{ s: Sito; sotto?: boolean }> = ({ s, sotto }) => (
    <div className="ma-quadro" aria-hidden={sotto || undefined}>
        <img className="ma-polpo" src={D('polpo')} alt="" width={760} height={771} />
        <NomeLargo as={sotto ? 'p' : 'h1'} nome={s.nome} className="ma-nome" perRiga={PER_RIGA} altezza={0.52} riga={onda} ferma />
    </div>
);

/**
 * Marea: la stampa a un colore dei mercati del pesce.
 * Effetto: il nome e il polpo sono immersi per metà; scorrendo l'acqua sale e li copre.
 */
const Marea: React.FC<SitoProps> = p => {
    const s = useSito(p);
    return (
        <Radice p={p} s={s} className="ma">
            <header className="ma-hero" id="inizio">
                <nav className="ma-nav" aria-label="Sezioni">
                    <Stato s={s} />
                    {voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}
                </nav>
                <Quadro s={s} />
                <div className="ma-acqua"><Quadro s={s} sotto /></div>
                <div className="ma-intro">
                    {s.motto && <p>{s.motto}</p>}
                    <div>{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div>
                </div>
            </header>

            <div className="ma-fondale">
                <div className="ma-banco" aria-hidden="true" data-p>
                    {[0, 1, 2, 3, 4, 5, 6].map(i => <img key={i} src={D('sardina')} alt="" loading="lazy" style={{ ['--k' as any]: i }} />)}
                </div>
                {s.storia && (
                    <section id="sec-storia" className="ma-storia">
                        {s.storia.titolo && <h2 data-r>{s.storia.titolo}</h2>}
                        {s.storia.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                    </section>
                )}
                {s.storia?.foto && <figure className="ma-foto" data-p><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
            </div>

            {s.portate.length > 0 && (
                <section id="sec-menu" className="ma-menu">
                    {s.portate.map((c, k) => (
                        <div key={c.id} className="ma-cat">
                            <h2 style={parola(c.nome)} data-p><span>{c.nome}</span></h2>
                            {c.desc && <p className="ma-cat-desc">{c.desc}</p>}
                            <ul>
                                {c.piatti.slice(0, 8).map(x => (
                                    <li key={x.id} data-r>
                                        <button type="button" className="ma-piatto menu-focus" onClick={x.apri}>
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                            <strong>{x.nome}</strong><Prezzo p={x} />
                                            {x.desc && <span>{x.desc}</span>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            {c.piatti.length > 8 && <button type="button" className="ma-altri menu-focus" onClick={c.apri}>Tutti i {c.piatti.length}</button>}
                            {k === 0 && <img className="ma-limone" src={D('limone')} alt="" loading="lazy" />}
                        </div>
                    ))}
                    <Pulsante a={{ label: s.ordina ? 'Ordina' : 'Apri tutto il menù', tipo: 'menu', onClick: p.goToMenu }} className="ma-tutto" />
                </section>
            )}

            {s.galleria.length > 0 && (
                <section className="ma-galleria">
                    {s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}
                    <Galleria foto={s.galleria} />
                </section>
            )}

            {s.recensioni.length > 0 && (
                <section className="ma-voci">
                    {s.recensioni.slice(0, 5).map((r, i) => <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}
                </section>
            )}

            <Altro s={s} />
            <Prenota s={s} p={p} className="ma-prenota" intro={<img src={D('limone')} alt="" loading="lazy" />} />

            <section id="sec-dove" className="ma-dove">
                {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2><span>Come arrivare</span></a>}
                {s.comeArrivare && <p>{s.comeArrivare}</p>}
                <Orari s={s} />
                <Contatti s={s} />
            </section>

            <footer className="ma-fondo">
                <NomeLargo as="p" nome={s.nome} perRiga={[8, 22]} altezza={0.4} className="ma-nome" riga={onda} ferma />
                <Legale p={p} />
            </footer>
        </Radice>
    );
};
export default Marea;
