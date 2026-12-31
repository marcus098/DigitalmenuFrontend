import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fmtMin, weekIntervals } from '../landing/liveHours';
import { SitoProps, useSito, Sito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './bancone.css';

const FASI = ['mattina', 'giorno', 'sera'] as const;

/** Adesivo che si stacca e si sposta col dito o col mouse. */
const Adesivo: React.FC<{ nome: string; className: string }> = ({ nome, className }) => {
    const ref = useRef<HTMLDivElement>(null);
    const pos = useRef({ x: 0, y: 0, sx: 0, sy: 0, su: false });
    const giu = (e: React.PointerEvent) => { const p = pos.current; p.su = true; p.sx = e.clientX - p.x; p.sy = e.clientY - p.y; ref.current?.setPointerCapture(e.pointerId); ref.current?.classList.add('preso'); };
    const muovi = (e: React.PointerEvent) => { const p = pos.current; if (!p.su || !ref.current) return; p.x = e.clientX - p.sx; p.y = e.clientY - p.sy; ref.current.style.translate = `${p.x}px ${p.y}px`; };
    const lascia = () => { pos.current.su = false; ref.current?.classList.remove('preso'); };
    return (
        <div ref={ref} className={`bc-adesivo ${className}`} onPointerDown={giu} onPointerMove={muovi} onPointerUp={lascia} onPointerCancel={lascia} aria-hidden="true">
            <img src={D(nome)} alt="" draggable={false} />
        </div>
    );
};

/** L'ora che scorre: dall'apertura alla chiusura del locale man mano che si scende nella pagina. */
const Orologio: React.FC<{ s: Sito }> = ({ s }) => {
    const [da, a] = useMemo(() => {
        const iv = (s.giorni ? weekIntervals(s.giorni) : []).flatMap(x => x || []);
        return iv.length ? [Math.min(...iv.map(i => i.start)), Math.max(...iv.map(i => i.end))] : [7 * 60, 22 * 60];
    }, [s.giorni]);
    const [min, setMin] = useState(da);
    useEffect(() => {
        const f = () => { const h = document.documentElement.scrollHeight - window.innerHeight; const q = h > 0 ? Math.min(1, window.scrollY / h) : 0; setMin(Math.round((da + (a - da) * q) / 5) * 5); };
        f();
        window.addEventListener('scroll', f, { passive: true });
        return () => window.removeEventListener('scroll', f);
    }, [da, a]);
    return <span className="bc-ora" aria-hidden="true">{fmtMin(min)}</span>;
};

/**
 * Bancone: gli adesivi sulla vetrina del bar.
 * Effetto: scendendo passa la giornata. Il fondo va dal cielo del mattino al sole di mezzogiorno alla sera, l'orologio cammina.
 */
const Bancone: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const box = ref.current, root = box?.closest<HTMLElement>('.bc');
        if (!box || !root || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) root.dataset.fase = (e.target as HTMLElement).dataset.ora; }), { rootMargin: '-50% 0px -50% 0px' });
        box.querySelectorAll('[data-ora]').forEach(x => io.observe(x));
        return () => io.disconnect();
    }, [s.portate.length]);
    const fase = (i: number) => FASI[Math.min(2, Math.floor((i / Math.max(1, s.portate.length)) * 3))];
    return (
        <Radice p={p} s={s} className="bc">
            <div ref={ref}>
                <div className="bc-barra">
                    <Orologio s={s} />
                    <nav aria-label="Sezioni">{voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}</nav>
                </div>
                <header className="bc-hero" data-lungo={(s.motto || '').length > 45 || undefined} data-ora="mattina" id="inizio">
                    <div className="bc-sole" aria-hidden="true" />
                    <NomeLargo nome={s.nome} className="bc-nome" perRiga={[7, 12]} altezza={(righe, tel) => (!tel && righe === 2 ? 0.46 : 0.62)}
                        riga={(t, r) => Array.from(t).map((c, i) => <span key={i} className="bc-l" style={{ ['--n' as any]: i + r * 5 }}>{c === ' ' ? '\u00a0' : c}</span>)} />
                    <Adesivo nome="caffe" className="a1" /><Adesivo nome="cornetto" className="a2" /><Adesivo nome="spritz" className="a3" /><Adesivo nome="panino" className="a4" />
                    <div className="bc-intro">
                        <div>{s.motto && <p>{s.motto}</p>}<Stato s={s} /></div>
                        <div className="bc-azioni">{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div>
                    </div>
                </header>

                {s.portate.length > 0 && (
                    <section id="sec-menu" className="bc-menu">
                        {s.portate.map((c, k) => (
                            <article key={c.id} className="bc-foglio" data-ora={fase(k)} data-r style={{ ['--g' as any]: `${[-1.4, 1.1, -.6, 1.6, -1][k % 5]}deg` }}>
                                <h2 style={parola(c.nome)}>{c.nome}</h2>
                                {c.desc && <p>{c.desc}</p>}
                                <ul>
                                    {c.piatti.slice(0, 8).map(x => (
                                        <li key={x.id}><button type="button" className="menu-focus" onClick={x.apri}>
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                            <span><strong>{x.nome}</strong>{x.desc && <small>{x.desc}</small>}</span><Prezzo p={x} />
                                        </button></li>
                                    ))}
                                </ul>
                                {c.piatti.length > 8 && <button type="button" className="bc-altri menu-focus" onClick={c.apri}>Tutti i {c.piatti.length}</button>}
                            </article>
                        ))}
                    </section>
                )}
                <div className="bc-tutto" data-ora="sera"><Pulsante a={{ label: s.ordina ? 'Ordina' : 'Tutto il listino', tipo: 'menu', onClick: p.goToMenu }} className="uno" /></div>

                {s.storia && (
                    <section id="sec-storia" className="bc-storia" data-ora="mattina">
                        {s.storia.titolo && <h2>{s.storia.titolo}</h2>}
                        {s.storia.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                        {s.storia.foto && <figure><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
                    </section>
                )}
                {s.galleria.length > 0 && <section className="bc-galleria" data-ora="giorno">{s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}<Galleria foto={s.galleria} /></section>}
                {s.recensioni.length > 0 && (
                    <section className="bc-voci" data-ora="giorno">
                        {s.recensioni.slice(0, 6).map((r, i) => <blockquote key={i} data-r style={{ ['--g' as any]: `${[2, -2.5, 1.2][i % 3]}deg` }}><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}
                    </section>
                )}
                <div data-ora="giorno"><Altro s={s} /><Prenota s={s} p={p} className="bc-prenota" /></div>

                <section id="sec-dove" className="bc-dove" data-ora="sera">
                    {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2></a>}
                    {s.comeArrivare && <p>{s.comeArrivare}</p>}
                    <div><Orari s={s} /><Contatti s={s} /></div>
                </section>
                <footer className="bc-fondo" data-ora="sera"><img src={D('spritz')} alt="" loading="lazy" /><NomeLargo as="p" nome={s.nome} perRiga={[8, 24]} altezza={0.4} /><Legale p={p} /></footer>
            </div>
        </Radice>
    );
};
export default Bancone;
