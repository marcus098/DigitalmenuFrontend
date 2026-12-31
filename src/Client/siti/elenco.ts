/**
 * Siti d'autore (dicembre 2026): ogni stile è un sito intero disegnato apposta, non una combinazione
 * di sezioni. Qui solo i dati leggeri (chiavi, nomi, testi per la dashboard): i componenti, i CSS e i
 * disegni si caricano quando servono (vedi index.tsx).
 *
 * La stessa chiave identifica anche il template del menu digitale (menuTemplates.ts) e quello del
 * menu da stampare: scegliendo uno stile il locale ottiene sito, menu e PDF coordinati.
 */

export const SITI = ['tribunali', 'marea', 'brace', 'bancone', 'cambio', 'maiolica', 'ortica'] as const;
export type SitoKey = typeof SITI[number];
export const isSito = (v: unknown): v is SitoKey => typeof v === 'string' && (SITI as readonly string[]).includes(v);

export interface SitoInfo {
    key: SitoKey;
    nome: string;
    /** Per chi è, in due parole (it, en) */
    per: [string, string];
    /** L'effetto che si ricorda, in una frase (it, en) */
    effetto: [string, string];
    /** Tipi di locale per il filtro della libreria */
    locali: string[];
}

export const SITI_INFO: SitoInfo[] = [
    {
        key: 'tribunali', nome: 'Tribunali', per: ['Pizzeria, trattoria', 'Pizzeria, trattoria'],
        effetto: ['Il nome riempie lo schermo su rosso pomodoro e la pizza gira mentre si scorre.', 'The name fills the screen on tomato red and the pizza spins as you scroll.'],
        locali: ['pizzeria', 'trattoria', 'street'],
    },
    {
        key: 'marea', nome: 'Marea', per: ['Pesce, ristorante sul mare', 'Seafood, by the sea'],
        effetto: ['Le lettere del nome si muovono come un\'onda, con polpi e sardine disegnati a pennello.', 'The letters of the name move like a wave, with brush-drawn octopus and sardines.'],
        locali: ['pesce', 'ristorante'],
    },
    {
        key: 'brace', nome: 'Brace', per: ['Griglia, braceria, pub', 'Grill, steakhouse, pub'],
        effetto: ['Lettere alte quanto lo schermo, incise nella brace, e faville che salgono.', 'Letters as tall as the screen, cut out of embers, with sparks rising.'],
        locali: ['braceria', 'pub', 'ristorante'],
    },
    {
        key: 'bancone', nome: 'Bancone', per: ['Bar, caffè, pasticceria', 'Bar, café, bakery'],
        effetto: ['La pagina segue la giornata: il colore cambia dalla colazione all\'aperitivo.', 'The page follows the day: the colour changes from breakfast to aperitivo.'],
        locali: ['bar', 'caffe', 'forno', 'gelateria', 'cocktail'],
    },
    {
        key: 'cambio', nome: 'Cambio', per: ['Osteria, enoteca, vini', 'Osteria, wine bar'],
        effetto: ['Una fila di bottiglie con le etichette fatte con le vostre portate.', 'A row of bottles whose labels are made from your own menu.'],
        locali: ['enoteca', 'trattoria', 'cocktail', 'bar'],
    },
    {
        key: 'maiolica', nome: 'Maiolica', per: ['Trattoria del Sud, agriturismo', 'Southern trattoria, farmhouse'],
        effetto: ['Una maiolica disegnata dal nome del locale: non ne esistono due uguali.', 'A majolica pattern drawn from the venue\'s name: no two are alike.'],
        locali: ['trattoria', 'ristorante', 'pesce', 'gelateria', 'forno'],
    },
    {
        key: 'ortica', nome: 'Ortica', per: ['Cucina d\'autore, sushi, contemporaneo', 'Fine dining, sushi, contemporary'],
        effetto: ['Un piatto alla volta, a tutto schermo, con tavole botaniche. Silenzioso ed elegante.', 'One dish at a time, full screen, with botanical plates. Quiet and elegant.'],
        locali: ['fine', 'ristorante', 'etnico', 'vegano'],
    },
];

export const sitoInfo = (k: string): SitoInfo | undefined => SITI_INFO.find(s => s.key === k);
