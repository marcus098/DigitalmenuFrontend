/** Divide il nome in righe equilibrate: "Osteria Trattoria Al Duomo" → 2 o 3 righe, mai "Al" da solo. */
export function righeNome(nome: string, perRiga: number): string[] {
    const parole = nome.trim().split(/\s+/);
    if (nome.trim().length <= perRiga || parole.length === 1) return [nome.trim()];
    let best: string[] = [nome.trim()];
    let costoBest = Infinity;
    const n = parole.length;
    for (let m = 1; m < 1 << (n - 1); m++) {
        const righe: string[] = [];
        let riga = parole[0];
        for (let i = 1; i < n; i++) { if (m & (1 << (i - 1))) { righe.push(riga); riga = parole[i]; } else riga += ' ' + parole[i]; }
        righe.push(riga);
        if (righe.length > 4) continue;
        const L = righe.map(x => x.length), max = Math.max(...L), min = Math.min(...L);
        const costo = Math.max(0, max - perRiga) * 4 + (max - min) + righe.length * 1.5 + (min < 4 ? 12 : 0);
        if (costo < costoBest) { costoBest = costo; best = righe; }
    }
    return best;
}
