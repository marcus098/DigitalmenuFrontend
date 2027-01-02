import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MapPin, MessageCircle, Phone, Mail, Star } from 'lucide-react';
import { BookingForm, FbIcon, IgIcon, legalLine, TkIcon } from '../landing/LandingPrimitives';
import { Lightbox, useLightbox } from '../landing/Lightbox';
import { liveStatus, useRomeNow } from '../landing/liveHours';
import { ActionBar } from '../landing/SectionsLanding';
import { Azione, Contatto, euro, Foto, orariInRighe, Piatto, Sito, SitoProps } from './dati';
import { righeNome } from './righe';
import { useSitoT } from '../landing/lingua';
import { useData } from '../../Context/DataContext';
import { LANGUAGE_NATIVE } from '../menuI18n';
import './comuni.css';

/** Mattoni comuni ai siti d'autore: solo comportamento (misure, scorrimento, moduli). L'aspetto è di ogni sito. */

const menoMovimento = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Scena: gli elementi [data-r] entrano quando si vedono, [data-p] ricevono --p (0 quando entrano dal basso,
 * 1 quando escono in alto) e la radice --sy (pixel scorsi). Senza IntersectionObserver o con "riduci movimento"
 * tutto è visibile e fermo: la classe che nasconde si mette solo quando l'osservatore è partito.
 */
export function useScena(ref: React.RefObject<HTMLElement | null>, attiva: boolean) {
    useEffect(() => {
        const root = ref.current;
        if (!root || !attiva || menoMovimento() || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('vista'); io.unobserve(e.target); }
        }), { rootMargin: '0px 0px -6% 0px' });
        const guarda = (n: Element) => { if (!n.classList.contains('vista')) io.observe(n); };
        root.querySelectorAll('[data-r]').forEach(guarda);
        const mo = new MutationObserver(rs => rs.forEach(r => r.addedNodes.forEach(n => {
            if (!(n instanceof Element)) return;
            if (n.hasAttribute('data-r')) guarda(n);
            n.querySelectorAll('[data-r]').forEach(guarda);
        })));
        mo.observe(root, { childList: true, subtree: true });
        root.classList.add('in-scena');

        let raf = 0;
        const passo = () => {
            raf = 0;
            const vh = window.innerHeight;
            root.style.setProperty('--sy', String(Math.round(window.scrollY)));
            root.querySelectorAll<HTMLElement>('[data-p]').forEach(el => {
                const r = el.getBoundingClientRect();
                if (r.bottom < -vh || r.top > vh * 2) return;
                el.style.setProperty('--p', Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height))).toFixed(4));
            });
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(passo); };
        passo();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
            root.classList.remove('in-scena');
        };
    }, [ref, attiva]);
}

/**
 * Nome a tutta larghezza: ogni riga viene misurata e ingrandita finché tocca i bordi del suo spazio.
 * `uguali`: tutte le righe alla stessa misura. `altezza`: quota massima dello schermo (0-1) per tutto il blocco, una sola, [telefono, computer] o calcolata dal numero di righe.
 */
export const NomeLargo: React.FC<{
    nome: string; className?: string; perRiga?: [number, number]; altezza?: number | [number, number] | ((righe: number, stretto: boolean) => number); uguali?: boolean; ferma?: boolean; as?: 'h1' | 'p';
    riga?: (testo: string, i: number) => React.ReactNode;
}> = ({ nome, className, perRiga = [9, 16], altezza: quota = 0.7, uguali, ferma, as: Tag = 'h1', riga }) => {
    const box = useRef<HTMLElement>(null);
    const [stretto, setStretto] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700);
    const righe = useMemo(() => righeNome(nome, stretto ? perRiga[0] : perRiga[1]), [nome, stretto, perRiga[0], perRiga[1]]);
    const altezza = typeof quota === 'number' ? quota : typeof quota === 'function' ? quota(righe.length, stretto) : quota[stretto ? 0 : 1];

    useLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        const misura = () => {
            const w = el.clientWidth;
            if (!w) return;
            setStretto(window.innerWidth < 700);
            const spans = Array.from(el.querySelectorAll<HTMLElement>(':scope > .nl-riga > .nl-testo'));
            if (ferma) el.classList.add('nl-misura'); // le lettere che cambiano larghezza si fermano mentre si misura
            // sempre dalla stessa dimensione: due misure dello stesso nome danno lo stesso risultato
            spans.forEach(s => { s.style.fontSize = '100px'; });
            let mis = spans.map(s => { const l = s.offsetWidth; return l > 0 ? (100 * w) / l * 0.995 : 100; });
            if (ferma) el.classList.remove('nl-misura');
            // "Al / Pescatore": la riga corta non diventa più del doppio dell'altra
            const minima = Math.min(...mis);
            mis = mis.map(m => (uguali ? minima : Math.min(m, minima * 2.1)));
            const lh = parseFloat(getComputedStyle(el).getPropertyValue('--nl-lh')) || 0.86;
            const tot = mis.reduce((a, b) => a + b * lh, 0);
            const k = Math.min(1, (window.innerHeight * altezza) / tot);
            // si rimpicciolisce tutto il blocco solo se è davvero troppo alto
            spans.forEach((s, i) => { s.style.fontSize = `${(mis[i] * k).toFixed(2)}px`; });
            // --nl-tira: quanto allungare le lettere in verticale per riempire l'altezza chiesta (usato da Brace)
            el.style.setProperty('--nl-tira', Math.max(1, Math.min(3.4, (window.innerHeight * altezza) / Math.max(1, tot))).toFixed(3));
            el.style.setProperty('--nl-h', `${(tot * k).toFixed(1)}px`);
        };
        misura();
        // l'altezza cambia per effetto della misura stessa: si rimisura solo se cambia la larghezza
        let larga = el.clientWidth;
        const ro = new ResizeObserver(() => { if (el.clientWidth !== larga) { larga = el.clientWidth; misura(); } });
        ro.observe(el);
        const f = (document as any).fonts;
        f?.ready?.then(misura);
        f?.addEventListener?.('loadingdone', misura);
        return () => { ro.disconnect(); f?.removeEventListener?.('loadingdone', misura); };
    }, [righe, uguali, ferma, altezza]);

    return (
        <Tag ref={box as any} className={`nl ${className || ''}`} aria-label={nome} data-righe={righe.length}>
            {righe.map((r, i) => (
                <span key={r + i} className="nl-riga" aria-hidden="true" style={{ ['--i' as any]: i }}>
                    <span className="nl-testo">{riga ? riga(r, i) : r}</span>
                </span>
            ))}
        </Tag>
    );
};

/** Lunghezza della parola più lunga: i titoli delle portate si stringono invece di spezzare "Caffetteria". */
export const parola = (s: string): React.CSSProperties => ({ ['--l' as any]: Math.max(4, ...s.split(/\s+/).map(x => x.length)) });

export const Pulsante: React.FC<{ a: Azione; className?: string; children?: React.ReactNode }> = ({ a, className, children }) => {
    const c = `menu-focus sd-btn ${className || ''}`;
    if (a.href) {
        const fuori = a.href.startsWith('https://');
        return <a href={a.href} className={c} {...(fuori ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children || a.label}</a>;
    }
    return <button type="button" onClick={a.onClick} className={c}>{children || a.label}</button>;
};

/** Prezzo "€ 12,50" (niente se è zero: percorsi degustazione, prezzo al chilo da chiedere). */
export const Prezzo: React.FC<{ p: Piatto; className?: string; simbolo?: boolean }> = ({ p, className, simbolo = true }) => {
    const t = useSitoT();
    return p.prezzo > 0 ? <span className={`sd-prezzo ${className || ''}`}>{p.da && <small>{t('from')} </small>}{euro(p.prezzo)}{simbolo && <small> €</small>}</span> : null;
};

export const Stato: React.FC<{ s: Sito; className?: string }> = ({ s, className }) => {
    const ora = useRomeNow(true);
    const st = liveStatus(s.giorni || undefined, ora, s.lang);
    if (!st) return null;
    return <p className={`sd-stato ${st.open ? 'aperto' : ''} ${className || ''}`} role="status"><i aria-hidden="true" />{st.text}</p>;
};

export const Orari: React.FC<{ s: Sito; className?: string }> = ({ s, className }) => {
    const ora = useRomeNow(true);
    const righe = orariInRighe(s.giorni, ora.dow, s.lang);
    if (!righe.length) return s.orariLiberi ? <p className={`sd-orari-testo ${className || ''}`}>{s.orariLiberi}</p> : null;
    return (
        <dl className={`sd-orari ${className || ''}`}>
            {righe.map(r => (
                <div key={r.giorni} className={`${r.oggi ? 'oggi' : ''} ${r.chiuso ? 'chiuso' : ''}`}>
                    <dt>{r.giorni}</dt>
                    <dd>{r.testo.split(/\s*·\s*/).map((x, i) => <span key={i}>{x}</span>)}</dd>
                </div>
            ))}
            {s.notaOrari && <p>{s.notaOrari}</p>}
        </dl>
    );
};

const ICONE: Record<Contatto['tipo'], React.ReactNode> = {
    tel: <Phone aria-hidden="true" />, wa: <MessageCircle aria-hidden="true" />, mail: <Mail aria-hidden="true" />, mappa: <MapPin aria-hidden="true" />,
    ig: <IgIcon />, fb: <FbIcon />, tt: <TkIcon />, ta: <ArrowUpRight aria-hidden="true" />,
};
export const Contatti: React.FC<{ s: Sito; className?: string; solo?: Contatto['tipo'][] }> = ({ s, className, solo }) => {
    const list = s.contatti.filter(c => !solo || solo.includes(c.tipo));
    if (!list.length) return null;
    return (
        <ul className={`sd-contatti ${className || ''}`}>
            {list.map(c => (
                <li key={c.tipo}>
                    <a className="menu-focus" href={c.href} {...(c.href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        {ICONE[c.tipo]}<span>{c.valore}</span>
                    </a>
                </li>
            ))}
        </ul>
    );
};

export const Prenota: React.FC<{ s: Sito; p: SitoProps; className?: string; intro?: React.ReactNode }> = ({ s, p, className, intro }) => (
    s.prenota ? (
        <section id="sec-prenota" className={`sd-prenota ${className || ''}`}>
            <div className="sd-prenota-testo" data-r>
                <h2>{s.prenota.titolo}</h2>
                {s.prenota.testo && <p>{s.prenota.testo}</p>}
                {intro}
            </div>
            <div className="sd-prenota-modulo" data-r><BookingForm localname={p.localname} /></div>
        </section>
    ) : null
);

export const Stelle: React.FC<{ n: number }> = ({ n }) => {
    const t = useSitoT();
    return <span className="sd-stelle" role="img" aria-label={t('stars', n)}>{[1, 2, 3, 4, 5].map(i => <Star key={i} aria-hidden="true" className={i <= n ? 'si' : ''} />)}</span>;
};

/** Foto cliccabili a schermo intero; il sito decide solo la disposizione (classe). */
export const Galleria: React.FC<{ foto: Foto[]; className?: string }> = ({ foto, className }) => {
    const lb = useLightbox(true);
    const t = useSitoT();
    if (!foto.length) return null;
    return (
        <>
            <ul className={`sd-galleria n${Math.min(foto.length, 12)} ${className || ''}`}>
                {foto.map((f, i) => (
                    <li key={i} data-r data-p style={{ ['--i' as any]: i }}>
                        <button type="button" className="menu-focus" onClick={lb.openAt(i)} aria-label={`${t('zoomPhoto', i + 1)}${f.alt ? `: ${f.alt}` : ''}`}>
                            <img src={f.url} alt={f.alt} loading="lazy" />
                        </button>
                        {f.caption && <small>{f.caption}</small>}
                    </li>
                ))}
            </ul>
            <Lightbox items={foto} index={lb.index} onClose={lb.close} onIndex={lb.setIndex} />
        </>
    );
};

/** Sezioni aggiunte dal locale che il sito non prevede: restano visibili, con i suoi caratteri e colori. */
export const Altro: React.FC<{ s: Sito; className?: string }> = ({ s, className }) => {
    const f = s.formula;
    if (!f && !s.testi.length && !s.video.length && !s.punti.length) return null;
    return (
        <section className={`sd-altro ${className || ''}`}>
            {f && (
                <article className="sd-formula" data-r>
                    {f.foto && <img src={f.foto.url} alt={f.foto.alt} loading="lazy" />}
                    <div>
                        <h2>{f.title}</h2>
                        {f.price.trim() && <p className="sd-formula-prezzo">{f.price}{f.priceNote.trim() && <small>{f.priceNote}</small>}</p>}
                        {f.time.trim() && <p className="sd-formula-ora">{f.time}</p>}
                        {f.text.trim() && <p>{f.text}</p>}
                    </div>
                </article>
            )}
            {s.punti.length > 0 && <ul className="sd-punti">{s.punti.map((x, i) => <li key={i} data-r><strong>{x.title}</strong>{x.sub && <span>{x.sub}</span>}</li>)}</ul>}
            {s.testi.map(t => (
                <article key={t.id} className="sd-testo" data-r>
                    {t.title.trim() && <h2>{t.title}</h2>}
                    {t.text.split(/\n\s*\n/).filter(x => x.trim()).map((x, i) => <p key={i}>{x}</p>)}
                </article>
            ))}
            {s.video.map((v, i) => (
                <figure key={i} className="sd-video" data-r>
                    {v.titolo && <h2>{v.titolo}</h2>}
                    <div><iframe src={v.src!} title={v.titolo || 'Video'} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
                    {v.nota && <figcaption>{v.nota}</figcaption>}
                </figure>
            ))}
        </section>
    );
};

export const Avviso: React.FC<{ s: Sito }> = ({ s }) => (s.avviso ? (
    <p className="sd-avviso" role="region" aria-label={s.t('notice')}>
        {s.avviso.testo}{s.avviso.href && <> <a className="menu-focus" href={s.avviso.href} target="_blank" rel="noopener noreferrer">{s.avviso.label || s.t('more')}</a></>}
    </p>
) : null);

export const Legale: React.FC<{ p: SitoProps; className?: string }> = ({ p, className }) => {
    const l = legalLine(p.legalName, p.vatNumber);
    return <p className={`sd-legale ${className || ''}`}>© {new Date().getFullYear()} {p.name}{l && ` · ${l}`} · Powered by AxiomGroup</p>;
};

/** Contenitore di ogni sito: scena, avviso in alto e barra azioni sul telefono. */
export const Radice: React.FC<{ p: SitoProps; s: Sito; className: string; children: React.ReactNode }> = ({ p, s, className, children }) => {
    const ref = useRef<HTMLDivElement>(null);
    useScena(ref, p.config.global.animation !== 'off');
    return (
        <div ref={ref} className={`sd ${className} ${p.config.global.actionBar ? 'lp-has-bar' : ''}`} data-lp-intensity={p.config.global.animation}>
            <Avviso s={s} />
            {children}
            {p.config.global.actionBar && <ActionBar p={p} />}
        </div>
    );
};

/** Scelta della lingua: solo le lingue in cui il locale ha scritto anche i testi del sito. */
export const Lingua: React.FC<{ p: SitoProps; s: Sito }> = ({ p, s }) => {
    const { menuLanguages, setMenuLang } = useData();
    const offerte = menuLanguages.filter(l => p.config.translations?.[l.code]);
    if (!offerte.length) return null;
    return (
        <select className="sd-lingua menu-focus" value={s.lang} onChange={e => setMenuLang(e.target.value)} aria-label={s.t('language')}>
            {['it', ...offerte.map(l => l.code)].map(c => <option key={c} value={c}>{c.toUpperCase()} · {LANGUAGE_NATIVE[c] ?? c}</option>)}
        </select>
    );
};

/** Nome di un piatto: il numero del menù di carta ("12. Carpaccio") si stacca dal nome. */
export { NomePiatto } from '../../Components/Client/MenuPrimitives';

/** Voci dell'intestazione: solo le parti che ci sono davvero. */
export const voci = (s: Sito, vetrina = false): [string, string][] => [
    ...(vetrina && s.storia ? [[s.t('kitchen'), 'sec-storia'] as [string, string]] : []),
    ...(s.portate.length ? [[s.t('menu'), 'sec-menu'] as [string, string]] : []),
    ...(!vetrina && s.storia ? [[s.t('about'), 'sec-storia'] as [string, string]] : []),
    ...(s.indirizzo || s.contatti.length || s.giorni ? [[s.t('where'), 'sec-dove'] as [string, string]] : []),
    ...(s.prenota ? [[s.t('book'), 'sec-prenota'] as [string, string]] : []),
];

export const D = (n: string) => `/landing/stili/${n}.webp`;
