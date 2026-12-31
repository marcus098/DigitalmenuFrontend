import React, { useEffect, useRef } from 'react';
import { Portata, SitoProps, useSito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import { righeNome } from './righe';
import './cambio.css';

/** Tre sagome di bottiglia (borgognotta, bordolese, renana) disegnate in un riquadro 120×400. */
const SAGOME = [
    'M46 6h28v14l-3 4v74c0 34 39 46 39 92v190c0 10-6 16-16 16H26c-10 0-16-6-16-16V190c0-46 39-58 39-92V24l-3-4z',
    'M46 6h28v14l-3 4v86c0 22 37 20 37 56v214c0 10-6 16-16 16H28c-10 0-16-6-16-16V166c0-36 37-34 37-56V24l-3-4z',
    'M48 6h24v14l-3 4v60c0 60 35 74 35 130v166c0 10-6 16-16 16H32c-10 0-16-6-16-16V214c0-56 35-70 35-130V24l-3-4z',
];
const VESTITI = [['var(--b)', 'var(--card)', 'var(--fg)'], ['var(--a)', 'var(--bt)', 'var(--fg)'], ['#e9f0d6', 'var(--b)', 'var(--bt)'], ['#c9563c', 'var(--card)', 'var(--fg)']];

/** Una bottiglia per portata: sull'etichetta il nome vero, diviso in righe, e quanti piatti ci sono dentro. */
const Bottiglia: React.FC<{ c: Portata; i: number; onClick: () => void }> = ({ c, i, onClick }) => {
    const [vetro, carta, inchiostro] = VESTITI[i % VESTITI.length];
    const righe = righeNome(c.nome, 8).slice(0, 3);
    const lungo = Math.max(...righe.map(r => r.length));
    const corpo = Math.min(23, 72 / Math.max(3, lungo * 0.56));
    const y0 = 272 - ((righe.length - 1) * corpo * 0.96) / 2;
    return (
        <button type="button" onClick={onClick} className="ca-bottiglia menu-focus" style={{ ['--i' as any]: i }} aria-label={c.nome}>
            <svg viewBox="0 0 120 400" aria-hidden="true">
                <path d={SAGOME[i % 3]} fill={vetro} />
                <path d="M46 6h28v44H46z" fill={inchiostro === 'var(--bt)' ? 'var(--a)' : inchiostro} />
                <path d="M22 206h9v146h-9z" fill="#fff" opacity=".16" />
                <rect x="17" y="214" width="86" height="112" rx={i % 2 ? 43 : 3} fill={carta} />
                <text textAnchor="middle" fill={inchiostro} style={{ fontFamily: 'var(--fd)', fontSize: corpo }}>
                    {righe.map((r, k) => <tspan key={k} x="60" y={y0 + k * corpo * 0.96 + corpo * 0.32}>{r}</tspan>)}
                </text>
                <text x="60" y="310" textAnchor="middle" fill={inchiostro} style={{ fontFamily: 'var(--fb)', fontSize: 7.4, fontWeight: 600 }}>{c.piatti.length === 1 ? 'uno solo' : `${c.piatti.length} in lista`}</text>
            </svg>
        </button>
    );
};

/**
 * Cambio: lo scaffale dell'oste.
 * Effetto: le bottiglie portano in etichetta le portate del locale; un filo di vino scende lungo la pagina e la riempie.
 */
const Cambio: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const pila = useRef<HTMLDivElement>(null);
    // etichette che si impilano: ognuna si ferma quando il suo fondo tocca il fondo dello schermo (così si legge anche se è alta)
    useEffect(() => {
        const box = pila.current;
        if (!box || typeof ResizeObserver === 'undefined') return;
        const f = () => box.querySelectorAll<HTMLElement>('.ca-etichetta').forEach(x => { x.style.top = `${Math.min(20, window.innerHeight - x.offsetHeight - 20)}px`; });
        const ro = new ResizeObserver(f);
        box.querySelectorAll('.ca-etichetta').forEach(x => ro.observe(x));
        window.addEventListener('resize', f);
        f();
        return () => { ro.disconnect(); window.removeEventListener('resize', f); };
    }, [s.portate.length]);
    return (
        <Radice p={p} s={s} className="ca">
            <header className="ca-hero" id="inizio">
                <nav className="ca-nav" aria-label="Sezioni"><Stato s={s} />{voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}</nav>
                <NomeLargo nome={s.nome} className="ca-nome" perRiga={[9, 14]} altezza={0.38} />
                <div className="ca-scaffale">
                    <div className="ca-intro">{s.motto && <p>{s.motto}</p>}<div>{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div></div>
                    <div className="ca-fila">{s.portate.slice(0, 7).map((c, i) => <Bottiglia key={c.id} c={c} i={i} onClick={() => p.scrollTo(`cat-${c.id}`)} />)}</div>
                </div>
            </header>

            <section id="sec-storia" className="ca-storia" data-p>
                <img src={D('mescita')} alt="" loading="lazy" />
                <div>
                    {s.storia?.titolo && <h2>{s.storia.titolo}</h2>}
                    {s.storia?.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                </div>
                {s.storia?.foto && <figure><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
            </section>

            {s.portate.length > 0 && (
                <section id="sec-menu" className="ca-menu">
                    <div ref={pila} className="ca-pila">
                        {s.portate.map((c, i) => (
                            <article key={c.id} id={`cat-${c.id}`} className={`ca-etichetta v${i % 4}`}>
                                <div className="ca-et-testa"><h2 style={parola(c.nome)}>{c.nome}</h2>{c.desc && <p>{c.desc}</p>}</div>
                                <ul>
                                    {c.piatti.slice(0, 8).map(x => (
                                        <li key={x.id}><button type="button" className="menu-focus" onClick={x.apri}>
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                            <span><strong>{x.nome}</strong>{x.desc && <small>{x.desc}</small>}</span><Prezzo p={x} />
                                        </button></li>
                                    ))}
                                    {c.piatti.length > 8 && <li><button type="button" className="menu-focus" onClick={c.apri}><strong>Tutti i {c.piatti.length}</strong></button></li>}
                                </ul>
                            </article>
                        ))}
                    </div>
                    <Pulsante a={{ label: s.ordina ? 'Ordina' : 'La lista completa', tipo: 'menu', onClick: p.goToMenu }} className="ca-tutto" />
                </section>
            )}

            {s.galleria.length > 0 && <section className="ca-galleria">{s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}<Galleria foto={s.galleria} /></section>}
            {s.recensioni.length > 0 && <section className="ca-voci">{s.recensioni.slice(0, 5).map((r, i) => <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}</section>}
            <Altro s={s} />
            <Prenota s={s} p={p} className="ca-prenota" />
            <section id="sec-dove" className="ca-dove">
                {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2></a>}
                {s.comeArrivare && <p>{s.comeArrivare}</p>}
                <div><Orari s={s} /><Contatti s={s} /></div>
            </section>
            <footer className="ca-fondo"><NomeLargo as="p" nome={s.nome} perRiga={[9, 26]} altezza={0.42} /><Legale p={p} /></footer>
        </Radice>
    );
};
export default Cambio;
