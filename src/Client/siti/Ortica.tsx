import React, { useEffect, useRef } from 'react';
import { SitoProps, useSito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, NomeLargo, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './ortica.css';

/** Tavole con la forma che occupano nella schermata: larga, alta, media. */
const TAVOLE: [string, string, RegExp][] = [
    ['trota', 'larga', /pesce|trot|salmon|branzin|orat[ae]\b|tonn|ricciol|baccal|merluzz|sgombr|acciug|alici|sard|anguill|rombo|sushi|sashimi|nigiri|fish|tuna|\bcod\b|\btrout/],
    ['piccione', 'larga', /piccion|anatra|poll[oi]\b|quagli|faraon|gallin|\boca\b|cappone|duck|chicken|pigeon|quail/],
    ['porcino', 'media', /fung|porcin|tartuf|finferl|chiodin|mushroom|truffle|shiitake|sottobosco|autunn/],
    ['pera', 'media', /per[ae]\b|mel[ae]\b|dolc|dessert|cioccolat|chocolate|gelat|sorbett|torta|tart\b|crostat|tirami|semifredd|frutt|fruit|miele|honey/],
    ['spiga', 'alta', /pane\b|bread|grissin|focacci|past[ae]\b|spaghett|tagli(olin|atell)|tortell|raviol|agnolott|gnocc|risott|\bris[oi]\b|\brice\b|gran[oi]\b|farro|orzo|lasagn|pizz|fieno/],
    ['carciofo', 'media', /carciof|artichoke|insalat|salad|verdur|vegetal|orto\b/],
    ['ortica', 'alta', /ortic|erb[ae]\b|nettle|herb/],
];
const NEUTRE = ['carciofo', 'ortica', 'porcino', 'spiga'];

/**
 * La tavola giusta per ogni piatto (il pesce per il pesce, la spiga per il pane), mai la stessa due volte di fila.
 * Conta di più la prima parola: tra "Capra e miele" e "Pera, alloro" la pera va al secondo.
 */
function tavole(piatti: { nome: string; desc?: string }[]): [string, string][] {
    const scelte = piatti.map(x => {
        const nome = x.nome.toLowerCase(), desc = (x.desc || '').toLowerCase();
        const v = TAVOLE.map(([n, , r]) => { const k = nome.search(r); return { n, f: k === 0 ? 3 : k > 0 ? 2 : r.test(desc) ? 1 : 0 }; });
        return v.reduce((m, c) => (c.f > m.f ? c : m), { n: '', f: 0 });
    });
    scelte.forEach((s, i) => { const d = scelte[i + 1]; if (d && s.n && s.n === d.n) { const via = d.f > s.f ? s : d; via.n = ''; } });
    let giro = 0;
    return scelte.map((s, i) => {
        for (let k = 0; !s.n && k < NEUTRE.length; k++) { const c = NEUTRE[giro++ % NEUTRE.length]; if (c !== scelte[i - 1]?.n && c !== scelte[i + 1]?.n) s.n = c; }
        return [s.n, TAVOLE.find(t => t[0] === s.n)?.[1] || 'media'];
    });
}

/**
 * Ortica: gli erbari e i cataloghi dei musei.
 * Effetto: il percorso scorre di lato mentre si scende, un piatto per schermata, ognuno con la sua tavola.
 */
const Ortica: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const corsia = useRef<HTMLElement>(null);
    // il locale ha scelto dei piatti: quelli. Altrimenti la prima portata, che di solito è il percorso o gli antipasti
    const passi = (s.evidenzaScelta ? s.evidenza : (s.portate[0]?.piatti || [])).slice(0, 7);
    const disegni = tavole(passi);
    useEffect(() => {
        const el = corsia.current;
        if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const f = () => {
            const r = el.getBoundingClientRect(), passo = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight))) * (passi.length - 1);
            // ogni piatto si ferma al centro: si muove solo nel tratto di mezzo tra uno e l'altro
            const i = Math.floor(passo), d = Math.max(0, Math.min(1, (passo - i - .22) / .56));
            el.style.setProperty('--q', ((i + d * d * (3 - 2 * d)) / Math.max(1, passi.length - 1)).toFixed(4));
        };
        f();
        window.addEventListener('scroll', f, { passive: true });
        window.addEventListener('resize', f);
        return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
    }, [passi.length]);
    return (
        <Radice p={p} s={s} className="or">
            <header className="or-hero" id="inizio">
                <nav className="or-nav" aria-label="Sezioni"><Stato s={s} />{voci(s).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}</nav>
                <img className="or-pianta" src={D('ortica')} alt="" width={573} height={1300} />
                <NomeLargo nome={s.nome} className="or-nome" perRiga={[10, 18]} altezza={0.5} />
                <div className="or-intro">{s.motto && <p>{s.motto}</p>}<div>{s.azioni.slice(0, 2).map((a, i) => <Pulsante key={i} a={a} />)}</div></div>
            </header>

            {passi.length > 1 && (
                <section ref={corsia} className="or-percorso" style={{ ['--n' as any]: passi.length }} aria-label={s.titoloEvidenza || s.portate[0]?.nome || 'I piatti'}>
                    <div className="or-finestra">
                        <p className="or-percorso-nome">{s.titoloEvidenza || s.portate[0]?.nome}</p>
                        <ol className="or-corsia">
                            {passi.map((x, i) => (
                                <li key={x.id}>
                                    <button type="button" className="menu-focus" onClick={x.apri}>
                                        {x.foto ? <img className="or-foto" src={x.foto} alt="" loading="lazy" /> : <img className={`or-tavola ${disegni[i][1]}`} src={D(disegni[i][0])} alt="" loading="lazy" />}
                                        <span className="or-passo"><strong>{x.nome}</strong>{x.desc && <span>{x.desc}</span>}{s.mostraPrezzi && <Prezzo p={x} />}</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <div className="or-avanti" aria-hidden="true"><i /></div>
                    </div>
                </section>
            )}

            {s.storia && (
                <section id="sec-storia" className="or-storia">
                    {s.storia.titolo && <h2>{s.storia.titolo}</h2>}
                    {s.storia.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                    {s.storia.foto && <figure data-p><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
                </section>
            )}

            {s.portate.length > 0 && (
                <section id="sec-menu" className="or-menu">
                    <img src={D('trota')} alt="" loading="lazy" data-p />
                    {s.portate.map(c => (
                        <div key={c.id} className="or-cat">
                            <div><h2 style={parola(c.nome)}>{c.nome}</h2>{c.desc && <p>{c.desc}</p>}</div>
                            <ul>
                                {c.piatti.slice(0, 12).map(x => <li key={x.id} data-r><button type="button" className="menu-focus" onClick={x.apri}><strong>{x.nome}</strong><span>{x.desc}</span><Prezzo p={x} simbolo={false} /></button></li>)}
                                {c.piatti.length > 12 && <li><button type="button" className="menu-focus" onClick={c.apri}><strong>Tutti i {c.piatti.length}</strong></button></li>}
                            </ul>
                        </div>
                    ))}
                    <Pulsante a={{ label: s.ordina ? 'Ordina' : 'Il menù completo', tipo: 'menu', onClick: p.goToMenu }} />
                </section>
            )}

            {s.galleria.length > 0 && <section className="or-galleria">{s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}<Galleria foto={s.galleria} /></section>}
            {s.recensioni.length > 0 && <section className="or-voci">{s.recensioni.slice(0, 5).map((r, i) => <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>)}</section>}
            <Altro s={s} />
            <Prenota s={s} p={p} className="or-prenota" />
            <section id="sec-dove" className="or-dove">
                <img src={D('pera')} alt="" loading="lazy" />
                <div>
                    {s.indirizzo && <a className="menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer"><h2>{s.indirizzo}</h2></a>}
                    {s.comeArrivare && <p>{s.comeArrivare}</p>}
                    <div><Orari s={s} /><Contatti s={s} /></div>
                </div>
            </section>
            <footer className="or-fondo"><NomeLargo as="p" nome={s.nome} perRiga={[10, 26]} altezza={0.4} /><Legale p={p} /></footer>
        </Radice>
    );
};
export default Ortica;
