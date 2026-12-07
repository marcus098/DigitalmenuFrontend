import { AppModule } from '../Utilities/entitlements';

/**
 * Moduli che aprono ogni pagina della dashboard (ne basta uno). Le pagine assenti sono di base: menu, sito,
 * QR, lingue, documenti, profilo. Chiave = primo segmento dopo /Dashboard/, in minuscolo.
 */
export const PAGE_MODULES: Record<string, AppModule[]> = {
    tables: ['SALA'],
    orders: ['SALA', 'ONLINE'],
    cassa: ['SALA', 'ONLINE'],
    printers: ['SALA', 'ONLINE'],
    analytics: ['SALA', 'ONLINE'],
    waiters: ['SALA', 'ONLINE'],
    waiteranalytics: ['SALA'],
    reservations: ['ONLINE'],
    slots: ['ONLINE'],
    delivery: ['ONLINE'],
    consegne: ['ONLINE'],
    paymentssettings: ['ONLINE'],
    cards: ['LOYALTY'],
};

export const modulesForPage = (href: string): AppModule[] | undefined => PAGE_MODULES[href.toLowerCase()];
