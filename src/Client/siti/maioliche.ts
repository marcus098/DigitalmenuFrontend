/**
 * Maioliche disegnate dal nome del locale: dallo stesso nome esce sempre la stessa piastrella,
 * da nomi diversi piastrelle diverse (colori, petali, stelle, lunette). Solo SVG, nessuna immagine da scaricare.
 */
function semi(nome: string): () => number {
    let h = 2166136261;
    for (const c of nome.trim().toLowerCase()) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); }
    return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export interface Tavolozza { fondo: string; a: string; b: string; c: string; bianco: string }

/** Due piastrelle sorelle (fronte e retro del movimento) come data URI. */
export function maiolica(nome: string, t: Tavolozza): [string, string] {
    const r = semi(nome || 'dineup');
    const pick = <T,>(v: T[]) => v[Math.floor(r() * v.length)];
    const giro = (n: number, f: (g: number) => string, off = 0) => Array.from({ length: n }, (_, i) => f((360 / n) * i + off)).join('');
    const angoli = (f: string) => [[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => f.replaceAll('X', String(x)).replaceAll('Y', String(y))).join('');
    const lati = (f: string) => [[50, 0, 0], [100, 50, 90], [50, 100, 180], [0, 50, 270]].map(([x, y, g]) => `<g transform="translate(${x} ${y}) rotate(${g})">${f}</g>`).join('');

    const petali = pick([4, 8]), forma = Math.floor(r() * 4), angolo = Math.floor(r() * 4), lato = Math.floor(r() * 4), cuore = pick([5, 7, 9]);
    const lung = 26 + r() * 12, larg = petali === 4 ? 10 + r() * 6 : 6 + r() * 3, giraPetali = pick([0, 45]);
    const quarto = 24 + r() * 16;

    const disegna = (k: [string, string, string, string]) => {
        const [fondo, uno, due, tre] = k;
        const p: string[] = [`<rect width="100" height="100" fill="${fondo}"/>`];
        // angoli: quattro quarti di cerchio che nella parete diventano tondi interi
        if (angolo === 0) p.push(angoli(`<circle cx="X" cy="Y" r="${quarto}" fill="${uno}"/><circle cx="X" cy="Y" r="${quarto * 0.62}" fill="${fondo}"/><circle cx="X" cy="Y" r="${quarto * 0.34}" fill="${due}"/>`));
        if (angolo === 1) p.push(angoli(`<rect x="-${quarto * 0.72}" y="-${quarto * 0.72}" width="${quarto * 1.44}" height="${quarto * 1.44}" transform="translate(X Y) rotate(45)" fill="${uno}"/><circle cx="X" cy="Y" r="${quarto * 0.42}" fill="${fondo}"/>`));
        if (angolo === 2) p.push(angoli(`<g transform="translate(X Y)">${giro(8, g => `<ellipse cx="0" cy="-${quarto * 0.62}" rx="${quarto * 0.2}" ry="${quarto * 0.4}" transform="rotate(${g})" fill="${uno}"/>`)}<circle r="${quarto * 0.24}" fill="${tre}"/></g>`));
        if (angolo === 3) p.push(angoli(`<circle cx="X" cy="Y" r="${quarto}" fill="${tre}"/><circle cx="X" cy="Y" r="${quarto * 0.72}" fill="${uno}"/>`));
        // lati: lunette e foglie che si completano con la piastrella accanto
        if (lato === 0) p.push(lati(`<circle r="12" fill="${due}"/><circle r="5" fill="${fondo}"/>`));
        if (lato === 1) p.push(lati(`<path d="M0 0C14 4 14 18 0 26C-14 18 -14 4 0 0Z" fill="${due}"/>`));
        if (lato === 2) p.push(lati(`<path d="M-13 0L0 17L13 0Z" fill="${due}"/>`));
        if (lato === 3) p.push(lati(`<path d="M-3 0h6v20h-6z" fill="${due}"/><circle cy="20" r="6" fill="${tre}"/>`));
        // fiore al centro
        const pet = forma === 0 ? `<path d="M0 0C${larg} -${lung * 0.3} ${larg} -${lung * 0.75} 0 -${lung}C-${larg} -${lung * 0.75} -${larg} -${lung * 0.3} 0 0Z" fill="C"/>`
            : forma === 1 ? `<ellipse cy="-${lung * 0.58}" rx="${larg * 0.85}" ry="${lung * 0.42}" fill="C"/>`
                : forma === 2 ? `<path d="M0 0L${larg * 0.8} -${lung * 0.45}L0 -${lung}L-${larg * 0.8} -${lung * 0.45}Z" fill="C"/>`
                    : `<path d="M0 -4C${larg * 1.1} -${lung * 0.5} ${larg * 0.7} -${lung} 0 -${lung * 0.82}C-${larg * 0.7} -${lung} -${larg * 1.1} -${lung * 0.5} 0 -4Z" fill="C"/>`;
        p.push('<g transform="translate(50 50)">');
        if (petali === 4) p.push(giro(4, g => `<g transform="rotate(${g}) scale(.72)">${pet.replace(/fill="C"/g, `fill="${tre}"`)}</g>`, giraPetali + 45));
        p.push(giro(petali, g => `<g transform="rotate(${g})">${pet.replace(/fill="C"/g, `fill="${uno}"`)}</g>`, giraPetali));
        p.push(`<circle r="${cuore + 3}" fill="${fondo}"/><circle r="${cuore}" fill="${due}"/></g>`);
        // fuga appena visibile: si legge "piastrella" e non "carta da parati"
        p.push('<path d="M0 0H100V100H0Z" fill="none" stroke="#000" stroke-opacity=".13" stroke-width=".8"/>');
        return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${p.join('')}</svg>`)}")`;
    };
    const vesti: [string, string, string, string][] = [
        [t.bianco, t.a, t.b, t.c], [t.bianco, t.b, t.c, t.a], [t.a, t.bianco, t.b, t.c], [t.bianco, t.c, t.a, t.b],
    ];
    const i = Math.floor(r() * vesti.length);
    return [disegna(vesti[i]), disegna(vesti[(i + 2) % vesti.length])];
}
