import React, { useEffect, useRef } from 'react';
import { SitoProps, useSito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './brace.css';

/** Tela di brace: rumore a più livelli colorato dal nero al giallo. Si disegna una volta sola, poi è un'immagine. */
function telaBrace(): string {
    const n = 512, c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    if (!g) return '';
    const griglia = (k: number) => { const v = Array.from({ length: k * k }, () => Math.random()); return (x: number, y: number) => {
        const fx = (x / n) * k, fy = (y / n) * k, x0 = Math.floor(fx), y0 = Math.floor(fy), s = (t: number) => t * t * (3 - 2 * t);
        const a = s(fx - x0), b = s(fy - y0), q = (i: number, j: number) => v[(i % k) + (j % k) * k];
        return (q(x0, y0) * (1 - a) + q(x0 + 1, y0) * a) * (1 - b) + (q(x0, y0 + 1) * (1 - a) + q(x0 + 1, y0 + 1) * a) * b;
    }; };
    const L = [griglia(5), griglia(11), griglia(26), griglia(60)], P = [0.44, 0.31, 0.17, 0.08];
    // le coordinate si piegano con due rumori larghi: niente quadretti, vene e grumi come nel carbone vivo
    const W1 = griglia(6), W2 = griglia(7), mod = (v: number) => ((v % n) + n) % n;
    const im = g.createImageData(n, n);
    // cenere, rosso cupo, brace, arancio, giallo
    const T: [number, number[]][] = [[0, [40, 12, 6]], [0.36, [120, 22, 6]], [0.5, [226, 54, 16]], [0.64, [255, 112, 32]], [0.8, [255, 190, 84]], [1, [255, 232, 170]]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const xx = mod(x + (W1(x, y) - 0.5) * 150), yy = mod(y + (W2(x, y) - 0.5) * 150);
        let v = 0; for (let k = 0; k < 4; k++) v += L[k](xx, yy) * P[k];
        v = v * 0.72 + (1 - Math.abs(L[1](yy, xx) * 2 - 1)) * 0.2;
        v = Math.max(0, Math.min(1, (v - 0.22) * 1.72));
        let i = 1; while (i < T.length - 1 && T[i][0] < v) i++;
        const [t0, a] = T[i - 1], [t1, b] = T[i], u = (v - t0) / (t1 - t0), o = (x + y * n) * 4;
        for (let k = 0; k < 3; k++) im.data[o + k] = a[k] + (b[k] - a[k]) * u;
        im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL('image/jpeg', 0.82);
}

/** Faville che salgono: pochi punti, fermi se la scena non si vede o con "riduci movimento". */
const Faville: React.FC = () => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = ref.current, g = c?.getContext('2d');
        if (!c || !g || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0, vivo = true, w = 0, h = 0;
        const misura = () => { w = c.width = c.clientWidth; h = c.height = c.clientHeight; };
        misura();
        const F = Array.from({ length: Math.min(70, Math.round(w / 18)) }, () => ({ x: Math.random(), y: Math.random(), v: 0.0011 + Math.random() * 0.0028, r: 0.7 + Math.random() * 1.9, f: Math.random() * 6 }));
        const passo = (t: number) => {
            if (!vivo) return;
            g.clearRect(0, 0, w, h);
            for (const p of F) {
                p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
                const x = (p.x + Math.sin(t / 1400 + p.f) * 0.012 * (1 - p.y)) * w;
                g.globalAlpha = Math.min(1, p.y * 1.5) * (0.55 + 0.45 * Math.sin(t / 130 + p.f * 9));
                g.fillStyle = p.r > 1.7 ? '#ffb35c' : '#ff6a2b';
                g.fillRect(x, p.y * h, p.r, p.r * 1.7);
            }
            raf = requestAnimationFrame(passo);
        };
        const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(passo); });
        io.observe(c);
        window.addEventListener('resize', misura);
        return () => { vivo = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', misura); };
    }, []);
    return <canvas ref={ref} className="br-faville" aria-hidden="true" />;
};

/**
 * Brace: le tavole incise dei macellai e i manifesti in legno.
 * Effetto: lettere alte quanto lo schermo, scavate in una brace viva; i nomi dei tagli sono tagliati in due dalla lama.
 */
const Brace: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const radice = useRef<HTMLElement>(null);
    // senza una scelta del locale: i primi piatti delle prime due portate, non il vino o l'acqua
    const tagli = s.evidenzaScelta ? s.evidenza.slice(0, 5) : [...(s.portate[0]?.piatti.slice(0, 2) || []), ...(s.portate[1]?.piatti.slice(0, 1) || [])];
    useEffect(() => { const u = telaBrace(); if (u) (radice.current?.closest('.br') as HTMLElement | null)?.style.setProperty('--tela', `url(${u})`); }, []);
    return (
        <Radice p={p} s={s} className="br">
            <header className="br-hero" id="inizio" ref={radice}>
                <nav className="br-nav" aria-label="Sezioni">
                    <Stato s={s} />
                    {voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}
                </nav>
                <NomeLargo nome={s.nome} className="br-nome" perRiga={[7, 15]} altezza={[0.57, 0.68]} />
                <Faville />
                <div className="br-sotto">
                    {s.motto && <p>{s.motto}</p>}
                    <div>{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div>
                </div>
            </header>

            {s.fotoHero[0] && <figure className="br-larga" data-p><img src={s.fotoHero[0].url} alt={s.fotoHero[0].alt} loading="lazy" /></figure>}

            {tagli.length > 2 && (
                <section className="br-tagli">
                    <img className="br-lama" src={D('mannaia')} alt="" loading="lazy" data-p />
                    {tagli.map((x, i) => (
                        <button key={x.id} type="button" className="br-taglio menu-focus" onClick={x.apri} data-p style={{ ['--k' as any]: i % 2 ? -1 : 1, ['--c' as any]: x.nome.length }} aria-label={x.nome}>
                            <span className="br-meta" aria-hidden="true">{x.nome}</span><span className="br-meta sotto" aria-hidden="true">{x.nome}</span>
                            <small>{x.desc}</small>{s.mostraPrezzi && <Prezzo p={x} />}
                        </button>
                    ))}
                </section>
            )}

            {s.portate.length > 0 && (
                <section id="sec-menu" className="br-menu">
                    <img className="br-tomahawk" src={D('tomahawk')} alt="" loading="lazy" />
                    {s.portate.map(c => (
                        <div key={c.id} className="br-cat">
                            <h2 style={parola(c.nome)} data-r>{c.nome}</h2>
                            {c.desc && <p className="br-cat-desc">{c.desc}</p>}
                            <ul>
                                {c.piatti.slice(0, 10).map(x => (
                                    <li key={x.id} data-r>
                                        <button type="button" className="br-piatto menu-focus" onClick={x.apri}>
                                            <strong>{x.nome}</strong><span>{x.desc}</span><Prezzo p={x} simbolo={false} />
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            {c.piatti.length > 10 && <button type="button" className="br-altri menu-focus" onClick={c.apri}>Tutti i {c.piatti.length}</button>}
                        </div>
                    ))}
                    <Pulsante a={{ label: s.ordina ? 'Ordina' : 'Tutto il menù', tipo: 'menu', onClick: p.goToMenu }} className="uno br-tutto" />
                </section>
            )}

            {s.storia && (
                <section id="sec-storia" className="br-storia">
                    {s.storia.foto && <figure data-p><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
                    <div>
                        {s.storia.titolo && <h2>{s.storia.titolo}</h2>}
                        {s.storia.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                    </div>
                </section>
            )}

            {s.galleria.length > 0 && <section className="br-galleria">{s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}<Galleria foto={s.galleria} /></section>}

            {s.recensioni.length > 0 && (
                <section className="br-voci">
                    {s.recensioni.slice(0, 5).map((r, i) => <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}
                </section>
            )}

            <Altro s={s} />
            <Prenota s={s} p={p} className="br-prenota" />

            <section id="sec-dove" className="br-dove">
                {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2></a>}
                {s.comeArrivare && <p>{s.comeArrivare}</p>}
                <div><Orari s={s} /><Contatti s={s} /></div>
            </section>

            <footer className="br-fondo"><NomeLargo as="p" nome={s.nome} className="br-nome" perRiga={[9, 26]} altezza={0.42} /><Legale p={p} /></footer>
        </Radice>
    );
};
export default Brace;
