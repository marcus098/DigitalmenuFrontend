import React from 'react';
import { Sito, SitoProps, useSito } from './dati';
import { Altro, Contatti, D, Galleria, Legale, Lingua, NomeLargo, NomePiatto, Orari, Prenota, Prezzo, Pulsante, Radice, Stato, Stelle, voci, parola } from './comuni';
import './tribunali.css';

/**
 * Home da vetrina (global.showcase): che cosa si mangia, qualche piatto scelto e le categorie da aprire.
 * L'elenco dei piatti sta solo nelle pagine del menù, dove porta anche il QR.
 */
const Vetrina: React.FC<{ s: Sito; p: SitoProps }> = ({ s, p }) => (
    <>
        {s.storia && (
            <section id="sec-storia" className="tr-cucina">
                {s.storia.titolo && <h2 data-r>{s.storia.titolo}</h2>}
                <div>{s.storia.testo.split(/\n\s*\n/).filter(x => x.trim()).map((x, i) => <p key={i} data-r>{x}</p>)}</div>
            </section>
        )}
        {s.evidenza.length > 0 && (
            <section className="tr-scelti">
                {s.titoloEvidenza && <h2>{s.titoloEvidenza}</h2>}
                <ul>
                    {s.evidenza.map(x => (
                        <li key={x.id} data-r>
                            <button type="button" className="menu-focus" onClick={x.apri}>
                                {(x.foto || x.disegno) && <img src={x.foto || D(x.disegno!)} className={x.foto ? 'foto' : ''} alt="" width={800} height={800} loading="lazy" />}
                                <strong><NomePiatto nome={x.nome} /></strong>
                                <small>{s.portate.find(c => c.piatti.some(y => y.id === x.id))?.nome}</small>
                                {s.mostraPrezzi && <Prezzo p={x} />}
                            </button>
                        </li>
                    ))}
                </ul>
            </section>
        )}
        {s.portate.length > 0 && (
            <section id="sec-menu" className="tr-indice">
                <h2>{s.t('theMenu')}</h2>
                <ol>
                    {s.portate.map(c => (
                        <li key={c.id}><button type="button" className="menu-focus" onClick={c.apri}><strong>{c.nome}</strong><b aria-hidden="true">{c.piatti.length}</b></button></li>
                    ))}
                </ol>
                <Pulsante a={{ label: s.t(s.ordina ? 'orderNow' : 'fullMenu'), tipo: 'menu', onClick: p.goToMenu }} className="uno" />
            </section>
        )}
    </>
);

/**
 * Tribunali: l'insegna dipinta e il tabellone dei prezzi delle pizzerie di Napoli.
 * Effetto: la pizza (un disegno, non una foto finta) gira con lo scorrimento sotto un nome enorme.
 */
const Tribunali: React.FC<SitoProps> = p => {
    const s = useSito(p);
    const g = p.config.global;
    const disegno = D(g.drawing || 'pizza');
    const vetrina = g.showcase;
    const chiama = s.contatti.find(c => c.tipo === 'tel');
    const MAX = 9; // piatti per portata in pagina: il resto è nel menù
    return (
        <Radice p={p} s={s} className={`tr ${g.light ? 'chiaro' : ''} ${vetrina ? 'vetrina' : ''}`}>
            <header className="tr-hero" id="inizio">
                <nav className="tr-nav" aria-label={s.t('sections')}>
                    <Stato s={s} />
                    <span className="tr-nav-voci">
                        {voci(s, vetrina).map(([l, id]) => <button key={id} type="button" className="menu-focus" onClick={() => p.scrollTo(id)}>{l}</button>)}
                    </span>
                    <Lingua p={p} s={s} />
                </nav>
                <NomeLargo nome={s.nome} className="tr-nome" perRiga={[8, 13]} altezza={0.6} />
                <div className="tr-piede-hero">
                    {s.motto && <p className="tr-motto">{s.motto}</p>}
                    <div className="tr-azioni">{s.azioni.slice(0, 3).map((a, i) => <Pulsante key={i} a={a} className={i ? 'due' : 'uno'} />)}</div>
                </div>
                <img className="tr-pizza" src={disegno} alt="" width={1200} height={1200} />
            </header>

            {s.portate.length > 1 && (
                <div className="tr-nastro" aria-hidden="true">
                    <div>{[0, 1, 2, 3].map(k => <span key={k}>{s.portate.map(c => <b key={c.id}>{c.nome}</b>)}</span>)}</div>
                </div>
            )}

            {vetrina && <Vetrina s={s} p={p} />}

            {!vetrina && s.portate.length > 0 && (
                <section id="sec-menu" className="tr-menu">
                    {s.portate.map(c => (
                        <div key={c.id} className="tr-cat">
                            <div className="tr-cat-testa">
                                <h2 style={parola(c.nome)}>{c.nome}</h2>
                                {c.desc && <p>{c.desc}</p>}
                            </div>
                            <ul>
                                {c.piatti.slice(0, MAX).map(x => (
                                    <li key={x.id} data-r>
                                        <button type="button" className="tr-piatto menu-focus" onClick={x.apri}>
                                            {x.foto && <img src={x.foto} alt="" loading="lazy" />}
                                            <span className="tr-piatto-testo"><strong><NomePiatto nome={x.nome} /></strong>{x.desc && <span>{x.desc}</span>}</span>
                                            <Prezzo p={x} simbolo={false} />
                                        </button>
                                    </li>
                                ))}
                                {c.piatti.length > MAX && <li><button type="button" className="tr-altri menu-focus" onClick={c.apri}>{s.t('others', c.piatti.length - MAX)}</button></li>}
                            </ul>
                        </div>
                    ))}
                    <div className="tr-menu-fine"><Pulsante a={{ label: s.t(s.ordina ? 'orderNow' : 'fullMenu'), tipo: 'menu', onClick: p.goToMenu }} className="uno" /></div>
                </section>
            )}

            {!vetrina && s.storia && (
                <section id="sec-storia" className={`tr-storia ${s.storia.foto ? 'con-foto' : ''}`}>
                    {s.storia.foto && <figure data-p><img src={s.storia.foto.url} alt={s.storia.foto.alt} loading="lazy" /></figure>}
                    <div>
                        {s.storia.titolo && <h2 data-r>{s.storia.titolo}</h2>}
                        {s.storia.paragrafi.map((x, i) => <p key={i} data-r className={i === 0 ? 'primo' : ''}>{x}</p>)}
                    </div>
                </section>
            )}

            {s.galleria.length > 0 && (
                <section className="tr-galleria">
                    {s.titoloGalleria && <h2>{s.titoloGalleria}</h2>}
                    <Galleria foto={s.galleria} className="tr-piatti" />
                </section>
            )}

            {s.recensioni.length > 0 && (
                <section className="tr-voci">
                    {s.recensioni.slice(0, 4).map((r, i) => (
                        <blockquote key={i} data-r><p>{r.text}</p><footer>{r.author} <Stelle n={r.stars} /></footer></blockquote>
                    ))}
                </section>
            )}

            <Altro s={s} />
            <Prenota s={s} p={p} className="tr-prenota" />

            <section id="sec-dove" className="tr-dove">
                {vetrina && <h2>{s.t('where')}</h2>}
                {s.indirizzo && (
                    <a className="tr-indirizzo menu-focus" href={s.mappa} target="_blank" rel="noopener noreferrer">
                        <span>{s.indirizzo}</span><small>{s.t('openMap')}</small>
                    </a>
                )}
                {s.comeArrivare && <p className="tr-come">{s.comeArrivare}</p>}
                {vetrina && chiama && <Pulsante a={{ label: `${s.t('call')} ${chiama.valore}`, tipo: 'call', href: chiama.href }} className="tr-chiama" />}
                <div className="tr-dove-griglia">
                    <Orari s={s} />
                    <Contatti s={s} solo={vetrina ? ['wa', 'mail', 'ig', 'fb', 'tt', 'ta'] : undefined} />
                </div>
            </section>

            <footer className="tr-fondo">
                <img src={disegno} alt="" loading="lazy" />
                <NomeLargo as="p" nome={s.nome} perRiga={[8, 20]} altezza={0.45} />
                <Legale p={p} />
            </footer>
        </Radice>
    );
};
export default Tribunali;
