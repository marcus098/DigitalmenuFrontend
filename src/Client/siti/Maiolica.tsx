import React, { useEffect, useMemo, useState } from 'react';
import { useMenuLook } from '../../Components/Client/MenuThemeProvider';
import { SitoProps, useSito } from './dati';
import { maiolica } from './maioliche';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './maiolica.css';

/** Parete di piastrelle vere: si posano a onda all'apertura e si girano quando ci si passa sopra. */
const Parete: React.FC = () => {
    const [[c, r], setDim] = useState<[number, number]>([0, 0]);
    useEffect(() => {
        const f = () => { const w = window.innerWidth, h = window.innerHeight, l = w < 700 ? w / 4 : Math.max(120, w / 11); setDim([Math.ceil(w / l), Math.ceil(h / l) + 1]); };
        f();
        window.addEventListener('resize', f);
        return () => window.removeEventListener('resize', f);
    }, []);
    return (
        <div className="mi-parete" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${c || 1}, 1fr)` }}>
            {Array.from({ length: c * r }, (_, i) => {
                const x = i % c, y = Math.floor(i / c);
                return <i key={i} style={{ ['--d' as any]: Math.round(Math.hypot(x - c * 0.2, y - r * 0.8) * 70) }}><b /><b /></i>;
            })}
        </div>
    );
};

/**
 * Maiolica: le cucine piastrellate del Sud.
 * Effetto: la piastrella nasce dal nome del locale, quindi ogni sito ha la sua. La parete si posa e si gira sotto le dita.
 */
const Maiolica: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const t = useMenuLook();
    const [m1, m2] = useMemo(() => maiolica(p.name, { fondo: t.bg, a: t.accent, b: t.bg, c: t.secondary, bianco: '#fdfdf8' }), [p.name, t.bg, t.accent, t.secondary]);
    return (
        <Radice p={p} s={s} className="mi">
            <div style={{ ['--m1' as any]: m1, ['--m2' as any]: m2 }}>
                <header className="mi-hero" id="inizio">
                    <Parete />
                    <div className="mi-cartello">
                        <img className="mi-limoni" src={D('limoni')} alt="" />
                        <nav className="mi-nav" aria-label="Sezioni"><Stato s={s} />{voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}</nav>
                        <NomeLargo nome={s.nome} className="mi-nome" perRiga={[12, 16]} altezza={[0.27, 0.42]} />
                        <div className="mi-intro">{s.motto && <p>{s.motto}</p>}<div>{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div></div>
                    </div>
                </header>

                {s.portate.length > 0 && (
                    <section id="sec-menu" className="mi-menu">
                        {s.portate.map((c, k) => (
                            <div key={c.id} className="mi-cat">
                                <div className="mi-fascia" aria-hidden="true" style={{ ['--k' as any]: k }} />
                                <div className="mi-cat-testa"><h2 style={parola(c.nome)} data-r>{c.nome}</h2>{c.desc && <p>{c.desc}</p>}</div>
                                <ul>
                                    {c.piatti.slice(0, 9).map(x => (
                                        <li key={x.id} data-r><button type="button" className="menu-focus" onClick={x.apri}>
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                            <span><strong>{x.nome}</strong>{x.desc && <small>{x.desc}</small>}</span><Prezzo p={x} simbolo={false} />
                                        </button></li>
                                    ))}
                                    {c.piatti.length > 9 && <li><button type="button" className="menu-focus" onClick={c.apri}><strong>Altri {c.piatti.length - 9}</strong></button></li>}
                                </ul>
                            </div>
                        ))}
                        <Pulsante a={{ label: s.ordina ? 'Ordina' : 'Tutto il menù', tipo: 'menu', onClick: p.goToMenu }} className="mi-tutto" />
                    </section>
                )}

                <section id="sec-storia" className={`mi-storia ${s.storia ? '' : 'vuota'}`}>
                    <img className="mi-fico" src={D('fico')} alt="" loading="lazy" data-p />
                    <div>
                        {s.storia?.titolo && <h2>{s.storia.titolo}</h2>}
                        {s.storia?.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                    </div>
                    {s.storia?.foto && <figure><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
                </section>

                {s.galleria.length > 0 && <section className="mi-galleria">{s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}<Galleria foto={s.galleria} /></section>}
                {s.recensioni.length > 0 && <section className="mi-voci">{s.recensioni.slice(0, 5).map((r, i) => <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}</section>}
                <Altro s={s} />
                <Prenota s={s} p={p} className="mi-prenota" />
                <section id="sec-dove" className="mi-dove">
                    {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2></a>}
                    {s.comeArrivare && <p>{s.comeArrivare}</p>}
                    <div><Orari s={s} /><Contatti s={s} /></div>
                </section>
                <footer className="mi-fondo"><div className="mi-muro" aria-hidden="true" /><div><NomeLargo as="p" nome={s.nome} perRiga={[9, 26]} altezza={0.4} /><Legale p={p} /></div></footer>
            </div>
        </Radice>
    );
};
export default Maiolica;
