import React from 'react';
import type { MenuTokens } from '../../../Client/menuTheme';
import { righeNome } from '../../../Client/siti/righe';
import { isSito, SitoKey } from '../../../Client/siti/elenco';
import { maiolica } from '../../../Client/siti/maioliche';

/**
 * Copertina A4 al vivo per i menù degli stili d'autore: il nome del locale a tutta pagina e il disegno dello stile.
 * È un solo SVG in millimetri (210 × 297): niente misure con JavaScript, quindi video e stampa sono uguali.
 */

const W = 210, H = 297, M = 13;
const D = (n: string) => `/landing/stili/${n}.webp`;

/** Larghezza media di una lettera (in em) per ogni carattere da titolo. */
const LARGA: Record<SitoKey, number> = { tribunali: 0.735, marea: 0.66, brace: 0.405, bancone: 0.615, cambio: 0.6, maiolica: 0.56, ortica: 0.545 };
const peso = (c: string) => (/[iljI'’.,!|]/.test(c) ? 0.5 : /[tfr ]/.test(c) ? 0.68 : /[mwMW]/.test(c) ? 1.42 : /[A-Z]/.test(c) ? 1.14 : 1);

/** Righe del nome portate alla larghezza `largo`: textLength corregge i pochi punti di scarto della stima. */
const Nome: React.FC<{ k: SitoKey; nome: string; y: number; largo?: number; alto: number; per?: number; colore: string; sotto?: boolean; stile?: React.CSSProperties; tira?: number }> =
    ({ k, nome, y, largo = W - 2 * M, alto, per = 11, colore, sotto, stile, tira = 1 }) => {
        const righe = righeNome(k === 'brace' ? nome.toUpperCase() : nome, per);
        const em = righe.map(r => Array.from(r).reduce((a, c) => a + peso(k === 'brace' ? c.toLowerCase() : c), 0) * LARGA[k]);
        const lh = k === 'brace' ? 0.84 : 0.92;
        let corpi = em.map(e => largo / e);
        const minimo = Math.min(...corpi);
        corpi = corpi.map(c => Math.min(c, minimo * 1.9));
        const f = Math.min(1, alto / (corpi.reduce((a, c) => a + c, 0) * lh * tira));
        corpi = corpi.map(c => c * f);
        const tot = corpi.reduce((a, c) => a + c, 0) * lh * tira;
        let base = sotto ? y - tot : y;
        return (
            <g fill={colore} style={{ fontFamily: 'var(--menu-font-display)', ...stile }}>
                {righe.map((r, i) => {
                    base += corpi[i] * lh * tira;
                    return <text key={i} transform={`translate(${M} ${(base - corpi[i] * 0.12 * tira).toFixed(2)}) scale(1 ${tira})`} fontSize={corpi[i].toFixed(2)} textLength={(em[i] * corpi[i]).toFixed(2)} lengthAdjust="spacingAndGlyphs">{r}</text>;
                })}
            </g>
        );
    };

const Riga: React.FC<{ t?: string; y: number; colore: string; x?: number; fine?: boolean }> = ({ t, y, colore, x = M, fine }) => (
    t ? <text x={fine ? W - M : x} y={y} textAnchor={fine ? 'end' : 'start'} fontSize="4.6" fontWeight="600" fill={colore} style={{ fontFamily: 'var(--menu-font-body)' }}>{t}</text> : null
);

const Copertina: React.FC<{ tokens: MenuTokens; nome: string; motto?: string; sub?: string }> = ({ tokens: t, nome, motto, sub }) => {
    if (!isSito(t.template)) return null;
    const k: SitoKey = t.template;
    const a = t.accent, at = t.accentText, b = t.secondary, bt = t.secondaryText, bg = t.bg, fg = t.text;
    let fondo = bg;
    let dentro: React.ReactNode = null;

    if (k === 'tribunali') {
        fondo = a;
        dentro = <>
            <image href={D('pizza')} x={-22} y={106} width={254} height={254} />
            <Nome k={k} nome={nome} y={19} alto={90} per={10} colore={at} />
            <Riga t={sub} y={14} colore={at} />
        </>;
    } else if (k === 'marea') {
        dentro = <>
            <image href={D('polpo')} x={34} y={24} width={146} height={146} preserveAspectRatio="xMidYMid meet" />
            <path d={`M0 176C26 164 52 164 79 173S132 186 158 177 193 168 ${W} 175V${H}H0Z`} fill={a} />
            <Nome k={k} nome={nome} y={H - 26} alto={86} per={11} colore={at} sotto stile={{ fontWeight: 850, fontStretch: '110%' }} />
            <Riga t={motto} y={18} colore={a} /><Riga t={sub} y={H - 13} colore={at} />
        </>;
    } else if (k === 'brace') {
        dentro = <>
            <Nome k={k} nome={nome} y={16} alto={150} per={9} tira={1.5} colore={a} />
            <image href={D('tomahawk')} x={-4} y={162} width={214} height={104} preserveAspectRatio="xMidYMid meet" />
            <Riga t={sub} y={H - 13} colore={fg} />
        </>;
    } else if (k === 'bancone') {
        dentro = <>
            <circle cx={105} cy={222} r={128} fill={b} />
            <image href={D('panino')} x={16} y={16} width={52} height={52} /><image href={D('cornetto')} x={130} y={24} width={60} height={60} />
            <Nome k={k} nome={nome} y={92} alto={104} per={9} colore={fg} />
            <image href={D('caffe')} x={20} y={208} width={62} height={62} /><image href={D('spritz')} x={138} y={200} width={50} height={76} />
            <Riga t={sub} y={H - 12} colore={fg} />
        </>;
    } else if (k === 'cambio') {
        dentro = <>
            <Nome k={k} nome={nome} y={12} alto={112} per={10} colore={a} />
            <image href={D('mescita')} x={62} y={122} width={138} height={160} preserveAspectRatio="xMaxYMax meet" />
            <rect x={0} y={281} width={W} height={16} fill={b} />
            {motto && <foreignObject x={M} y={150} width={66} height={60}><p style={{ margin: 0, color: fg, fontFamily: 'var(--menu-font-body)', fontWeight: 600, fontSize: 6.4, lineHeight: 1.25 }}>{motto}</p></foreignObject>}
            <Riga t={sub} y={291} colore={bt} />
        </>;
    } else if (k === 'maiolica') {
        const [m1] = maiolica(nome, { fondo: bg, a, b: bg, c: b, bianco: '#fdfdf8' });
        const href = m1.slice(5, -2), l = 42;
        dentro = <>
            {Array.from({ length: 40 }, (_, i) => <image key={i} href={href} x={(i % 5) * l} y={Math.floor(i / 5) * l} width={l + 0.15} height={l + 0.15} />)}
            <rect x={M} y={182} width={W - 2 * M} height={H - 182 - M} fill={bg} />
            <g transform="translate(9 0)"><Nome k={k} nome={nome} y={258} largo={W - 2 * M - 18} alto={62} per={12} colore={a} sotto /><Riga t={motto} y={266} colore={fg} /><Riga t={sub} y={274} colore={fg} /></g>
            <image href={D('limoni')} x={42} y={118} width={170} height={82} preserveAspectRatio="xMaxYMax meet" />
        </>;
    } else {
        dentro = <>
            <image href={D('ortica')} x={88} y={-6} width={104} height={236} preserveAspectRatio="xMidYMin meet" />
            <Nome k={k} nome={nome} y={H - 40} alto={86} per={12} colore={fg} sotto stile={{ fontWeight: 300, letterSpacing: '-.04em' }} />
            <Riga t={motto} y={H - 22} colore={fg} /><Riga t={sub} y={H - 13} colore={fg} />
        </>;
    }
    return <svg className="pdf-copertina" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={nome}><rect width={W} height={H} fill={fondo} />{dentro}</svg>;
};

export default Copertina;
