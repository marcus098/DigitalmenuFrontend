import { useEffect, useState } from 'react';
import type { DayHours } from './landingConfig';
import { giorno, useSitoLocale } from './lingua';

/**
 * Orari "vivi" del sito vetrina: avviso "Aperto ora · chiude all'01:00" / "Chiuso · apre alle 18:00"
 * calcolato sull'ora del locale (di norma quella di Roma) a partire dalla sezione Orari (testo libero per giorno, lunedì = 0).
 *
 * Il testo del giorno viene letto in modo tollerante: "18:00–01:00", "18-1", "12.00 - 15.00 · 19.00 - 23.00",
 * "dalle 19 alle 23:30". La chiusura dopo mezzanotte appartiene al giorno in cui si è aperto
 * (domenica 18:00–01:00 → lunedì alle 00:30 è ancora aperto, anche se il lunedì è chiuso).
 * Se il testo di oggi non si capisce ("su prenotazione") l'avviso non compare: meglio niente che sbagliato.
 */

/** Minuti dalla mezzanotte; la fine può superare 1440 (chiusura dopo mezzanotte). */
export interface Interval { start: number; end: number }

const RANGE = /(\d{1,2})(?:[:.](\d{2}))?\s*(?:–|—|-|alle|a|to)\s*(\d{1,2})(?:[:.](\d{2}))?/gi;

const toMin = (h: string, m: string | undefined): number | null => {
    const hh = parseInt(h, 10);
    const mm = m ? parseInt(m, 10) : 0;
    if (hh > 24 || mm > 59 || (hh === 24 && mm > 0)) return null;
    return hh * 60 + mm;
};

/** Fasce di un giorno; null = testo presente ma non leggibile. Lista vuota = nessun orario scritto. */
export function parseDayText(text: string): Interval[] | null {
    const t = (text || '').trim();
    if (!t) return [];
    const out: Interval[] = [];
    for (const m of Array.from(t.matchAll(RANGE))) {
        const start = toMin(m[1], m[2]);
        let end = toMin(m[3], m[4]);
        if (start === null || end === null) continue;
        if (end <= start) end += 1440;
        out.push({ start, end });
    }
    return out.length ? out : null;
}

/** "18:00–22:00" → una fascia (stessa lettura degli orari). */
export function parseRange(text: string): Interval | null {
    const r = parseDayText(text);
    return r && r.length ? r[0] : null;
}

/** Ora del locale: giorno della settimana (lunedì = 0) e minuti dalla mezzanotte. */
export interface RomeNow { dow: number; min: number }

const DOW: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

export function romeNow(date = new Date(), timeZone = 'Europe/Rome'): RomeNow {
    try {
        const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).formatToParts(date);
        const get = (k: string) => parts.find(p => p.type === k)?.value || '';
        const dow = DOW[get('weekday')];
        if (dow !== undefined) return { dow, min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
    } catch { /* browser senza fusi orari: ora locale */ }
    return { dow: (date.getDay() + 6) % 7, min: date.getHours() * 60 + date.getMinutes() };
}

/** Ora del locale (fuso del sito) aggiornata ogni 30 secondi (per avviso e linea del tempo). */
export function useRomeNow(enabled = true): RomeNow {
    const { timeZone } = useSitoLocale();
    const [now, setNow] = useState<RomeNow>(() => romeNow(undefined, timeZone));
    useEffect(() => {
        if (!enabled) return;
        setNow(romeNow(undefined, timeZone));
        const id = window.setInterval(() => setNow(romeNow(undefined, timeZone)), 30_000);
        return () => window.clearInterval(id);
    }, [enabled, timeZone]);
    return now;
}

export const fmtMin = (min: number): string => {
    const m = ((min % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** "alle 18:00", ma "all'01:00", "all'08:00", "all'11:00" (si legge "all'una", "all'otto", "all'undici"). */
export const alle = (min: number): string => {
    const h = Math.floor((((min % 1440) + 1440) % 1440) / 60);
    return `${h === 1 || h === 8 || h === 11 ? 'all\'' : 'alle '}${fmtMin(min)}`;
};

const esAlas = (min: number): string => `${Math.floor((((min % 1440) + 1440) % 1440) / 60) === 1 ? 'a la' : 'a las'} ${fmtMin(min)}`;
/** Frasi dell'avviso per lingua: `quando` è vuoto (oggi), "domani" o il nome del giorno. */
const FRASI: Record<string, { aperto: (m: number) => string; chiuso: string; oggiChiuso: string; apre: (m: number, quando: string, riapre: boolean) => string; domani: string }> = {
    it: {
        aperto: m => `Aperto ora · chiude ${alle(m)}`, chiuso: 'Chiuso', oggiChiuso: 'Oggi chiuso', domani: 'domani',
        apre: (m, q, r) => `${r ? 'riapre' : 'apre'} ${q ? `${q} ` : ''}${alle(m)}`,
    },
    en: {
        aperto: m => `Open now · closes at ${fmtMin(m)}`, chiuso: 'Closed', oggiChiuso: 'Closed today', domani: 'tomorrow',
        apre: (m, q, r) => `${r ? 'reopens' : 'opens'} ${q ? `${q} ` : ''}at ${fmtMin(m)}`,
    },
    es: {
        aperto: m => `Abierto · cierra ${esAlas(m)}`, chiuso: 'Cerrado', oggiChiuso: 'Hoy cerrado', domani: 'mañana',
        apre: (m, q, r) => `${r ? 'reabre' : 'abre'} ${q ? (q === 'mañana' ? 'mañana ' : `el ${q} `) : ''}${esAlas(m)}`,
    },
    de: {
        aperto: m => `Geöffnet · bis ${fmtMin(m)} Uhr`, chiuso: 'Geschlossen', oggiChiuso: 'Heute geschlossen', domani: 'morgen',
        apre: (m, q) => (q ? `öffnet ${q} um ${fmtMin(m)} Uhr` : `ab ${fmtMin(m)} Uhr`),
    },
    fr: {
        aperto: m => `Ouvert · ferme à ${fmtMin(m)}`, chiuso: 'Fermé', oggiChiuso: "Fermé aujourd'hui", domani: 'demain',
        apre: (m, q, r) => `${r ? 'rouvre' : 'ouvre'} ${q ? `${q} ` : ''}à ${fmtMin(m)}`,
    },
};

export interface LiveStatus {
    open: boolean;
    /** Testo principale: "Aperto ora · chiude all'01:00". */
    text: string;
    /** Fascia in corso (per la linea del tempo): inizio e fine in minuti del giorno di apertura. */
    closesAt?: number;
}

/** Fasce di tutti i giorni; null se oggi (o ieri, per la coda notturna) non è leggibile o non c'è nulla. */
export function weekIntervals(days: DayHours[]): (Interval[] | null)[] {
    return days.slice(0, 7).map(d => (d.closed ? [] : parseDayText(d.text)));
}

/** Fasce di oggi (giorno di apertura), con la coda della notte precedente già passata. */
export function todayIntervals(days: DayHours[], now: RomeNow): Interval[] {
    const week = weekIntervals(days);
    return week[now.dow] || [];
}

export function liveStatus(days: DayHours[] | undefined, now: RomeNow, lang = 'it'): LiveStatus | null {
    const f = FRASI[lang] ?? FRASI.it;
    if (!days || days.length < 7) return null;
    const week = weekIntervals(days);
    // nessun orario scritto da nessuna parte: niente avviso
    if (!week.some(w => w && w.length)) return null;
    const today = week[now.dow];
    const yesterday = week[(now.dow + 6) % 7];

    // 1) coda della sera prima (es. domenica 18:00–01:00, lunedì alle 00:30)
    for (const iv of yesterday || []) {
        if (iv.end > 1440 && now.min < iv.end - 1440) {
            return { open: true, text: f.aperto(iv.end), closesAt: iv.end - 1440 };
        }
    }
    // testo di oggi non leggibile ("su prenotazione"): meglio non dire nulla
    if (today === null) return null;
    // 2) fascia di oggi in corso
    for (const iv of today) {
        if (now.min >= iv.start && now.min < iv.end) return { open: true, text: f.aperto(iv.end), closesAt: iv.end };
    }
    // 3) chiuso: prossima apertura
    const later = today.filter(iv => iv.start > now.min).sort((a, b) => a.start - b.start)[0];
    const closedToday = days[now.dow]?.closed;
    const head = closedToday ? f.oggiChiuso : f.chiuso;
    if (later) return { open: false, text: `${head} · ${f.apre(later.start, '', false)}` };
    for (let i = 1; i <= 7; i++) {
        const d = (now.dow + i) % 7;
        const first = (week[d] || []).slice().sort((a, b) => a.start - b.start)[0];
        if (!first) continue;
        const when = i === 1 ? f.domani : giorno(d, lang);
        return { open: false, text: `${head} · ${f.apre(first.start, when, !!closedToday)}` };
    }
    return { open: false, text: head };
}
