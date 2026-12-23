import { tr } from '../uiLang';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Tempo trascorso in italiano: "adesso", "12 min fa", "5 ore fa", "4 mesi, 16 giorni, 18 ore fa".
 * Mesi da 30 giorni e anni da 12 mesi: è un'indicazione, la data esatta va nel title.
 */
export const timeAgo = (iso: string | number | Date | null | undefined, now = Date.now()): string => {
    if (iso == null) return '';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return '';
    const min = Math.floor(Math.max(0, now - t) / 60000);
    if (min < 1) return tr('adesso', 'just now');
    if (min < 60) return tr(`${min} min fa`, `${min} min ago`);
    const totalHours = Math.floor(min / 60);
    if (totalHours < 24) return tr(`${plural(totalHours, 'ora', 'ore')} fa`, `${plural(totalHours, 'hour', 'hours')} ago`);

    const hours = totalHours % 24;
    const totalDays = Math.floor(totalHours / 24);
    const days = totalDays % 30;
    const totalMonths = Math.floor(totalDays / 30);
    const months = totalMonths % 12;
    const years = Math.floor(totalMonths / 12);

    const parts = [
        years ? tr(plural(years, 'anno', 'anni'), plural(years, 'year', 'years')) : '',
        months ? tr(plural(months, 'mese', 'mesi'), plural(months, 'month', 'months')) : '',
        days ? tr(plural(days, 'giorno', 'giorni'), plural(days, 'day', 'days')) : '',
        // Le ore contano solo finché non si parla di anni
        hours && !years ? tr(plural(hours, 'ora', 'ore'), plural(hours, 'hour', 'hours')) : '',
    ].filter(Boolean);
    return tr(`${parts.join(', ')} fa`, `${parts.join(', ')} ago`);
};
