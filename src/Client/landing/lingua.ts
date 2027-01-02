import { createContext, useCallback, useContext, useEffect } from 'react';

/**
 * Lingua e fuso orario del sito vetrina.
 *
 * Il sito si legge in un'altra lingua solo se il locale ne ha i testi (landingConfig.translations): tradurre
 * i pulsanti e lasciare in italiano il resto farebbe una pagina a metà. Qui stanno le scritte fisse degli stili
 * d'autore; i testi del locale si sostituiscono con localizeConfig (landingConfig.ts).
 */
export interface SitoLocale { lang: string; timeZone: string }
export const SitoLocaleContext = createContext<SitoLocale>({ lang: 'it', timeZone: 'Europe/Rome' });
export const useSitoLocale = () => useContext(SitoLocaleContext);

const TESTI = {
    menu: { it: 'Menù', en: 'Menu', es: 'Carta', de: 'Speisekarte', fr: 'Menu' },
    about: { it: 'Chi siamo', en: 'About us', es: 'Quiénes somos', de: 'Über uns', fr: 'Qui sommes-nous' },
    kitchen: { it: 'La cucina', en: 'Our food', es: 'La cocina', de: 'Die Küche', fr: 'La cuisine' },
    where: { it: 'Dove siamo', en: 'Find us', es: 'Dónde estamos', de: 'So finden Sie uns', fr: 'Nous trouver' },
    book: { it: 'Prenota', en: 'Book', es: 'Reservar', de: 'Reservieren', fr: 'Réserver' },
    bookTable: { it: 'Prenota un tavolo', en: 'Book a table', es: 'Reservar mesa', de: 'Tisch reservieren', fr: 'Réserver une table' },
    theMenu: { it: 'Il menù', en: 'The menu', es: 'La carta', de: 'Speisekarte', fr: 'Le menu' },
    call: { it: 'Chiama', en: 'Call', es: 'Llamar', de: 'Anrufen', fr: 'Appeler' },
    more: { it: 'Scopri di più', en: 'Find out more', es: 'Saber más', de: 'Mehr erfahren', fr: 'En savoir plus' },
    takeaway: { it: 'Asporto', en: 'Takeaway', es: 'Para llevar', de: 'Zum Mitnehmen', fr: 'À emporter' },
    delivery: { it: 'A domicilio', en: 'Delivery', es: 'A domicilio', de: 'Lieferung', fr: 'Livraison' },
    phone: { it: 'Telefono', en: 'Phone', es: 'Teléfono', de: 'Telefon', fr: 'Téléphone' },
    directions: { it: 'Indicazioni', en: 'Directions', es: 'Cómo llegar', de: 'Route', fr: 'Itinéraire' },
    openMap: { it: 'Apri la mappa', en: 'Open the map', es: 'Abrir el mapa', de: 'Karte öffnen', fr: 'Ouvrir la carte' },
    fullMenu: { it: 'Apri il menù completo', en: 'Open the full menu', es: 'Abrir la carta completa', de: 'Ganze Speisekarte öffnen', fr: 'Ouvrir le menu complet' },
    orderNow: { it: 'Ordina adesso', en: 'Order now', es: 'Pedir ahora', de: 'Jetzt bestellen', fr: 'Commander' },
    others: { it: 'Altri {n}', en: '{n} more', es: '{n} más', de: '{n} weitere', fr: '{n} autres' },
    from: { it: 'da', en: 'from', es: 'desde', de: 'ab', fr: 'dès' },
    everyDay: { it: 'Tutti i giorni', en: 'Every day', es: 'Todos los días', de: 'Täglich', fr: 'Tous les jours' },
    closed: { it: 'chiuso', en: 'closed', es: 'cerrado', de: 'geschlossen', fr: 'fermé' },
    stars: { it: '{n} stelle su 5', en: '{n} stars out of 5', es: '{n} estrellas de 5', de: '{n} von 5 Sternen', fr: '{n} étoiles sur 5' },
    zoomPhoto: { it: 'Ingrandisci la foto {n}', en: 'Enlarge photo {n}', es: 'Ampliar la foto {n}', de: 'Foto {n} vergrößern', fr: 'Agrandir la photo {n}' },
    notice: { it: 'Avviso', en: 'Notice', es: 'Aviso', de: 'Hinweis', fr: 'Avis' },
    sections: { it: 'Sezioni', en: 'Sections', es: 'Secciones', de: 'Bereiche', fr: 'Sections' },
    quickActions: { it: 'Azioni rapide', en: 'Quick actions', es: 'Acciones rápidas', de: 'Schnellzugriff', fr: 'Actions rapides' },
    language: { it: 'Lingua', en: 'Language', es: 'Idioma', de: 'Sprache', fr: 'Langue' },
} as const;
export type SitoTestoKey = keyof typeof TESTI;

export const sitoTesto = (k: SitoTestoKey, lang: string, n?: string | number): string => {
    const riga = TESTI[k] as Record<string, string>;
    return (riga[lang] ?? riga.it).replace('{n}', String(n ?? ''));
};

/** t('call') nella lingua del sito. */
export const useSitoT = () => {
    const { lang } = useSitoLocale();
    return useCallback((k: SitoTestoKey, n?: string | number) => sitoTesto(k, lang, n), [lang]);
};

const LOCALI: Record<string, string> = { it: 'it-IT', en: 'en-GB', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' };
/** Nome del giorno (lunedì = 0), intero o breve, scritto come si usa in quella lingua. */
export const giorno = (i: number, lang: string, forma: 'long' | 'short' = 'long'): string => {
    const s = new Intl.DateTimeFormat(LOCALI[lang] ?? 'it-IT', { weekday: forma, timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + i)));
    return s.replace(/\.$/, '');
};
export const maiuscola = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** <html lang> della pagina che si sta leggendo: senza, il browser propone di tradurre un testo già tradotto. */
export const useHtmlLang = (lang: string) => {
    useEffect(() => {
        const prima = document.documentElement.lang;
        document.documentElement.lang = lang;
        return () => { document.documentElement.lang = prima; };
    }, [lang]);
};
