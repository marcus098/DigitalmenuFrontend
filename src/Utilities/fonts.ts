import { tr } from '../uiLang';

/**
 * Catalogo font disponibili nella dashboard.
 *
 * Ogni voce ha:
 *  - key:    valore stabile salvato in StyleDto.font
 *  - name:   etichetta umana per il dropdown
 *  - family: CSS font-family (con fallback)
 *  - google: query Google Fonts (usata per costruire il link al CDN); null = font di sistema
 *
 * Il loader (MenuThemeProvider) carica il CSS Google Fonts solo per il font scelto,
 * così evitiamo di scaricare 10 famiglie a vuoto.
 */

export interface FontOption {
    key: string;
    name: string;
    family: string;
    google: string | null;
    /** Font ormai "da AI" (Inter, Poppins, Playfair…): restano validi per i locali che li hanno già scelti
     *  ma non vengono più proposti nel menu a tendina. */
    legacy?: boolean;
}

export const AVAILABLE_FONTS: FontOption[] = [
    { key: 'system',           get name() { return tr('Sistema', 'System'); },                       family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', google: null },
    // Proposti: caratteri con una storia tipografica precisa, lontani dai soliti default
    { key: 'spectral',         get name() { return tr('Spectral (libro, leggibile)', 'Spectral (bookish, readable)'); },   family: 'Spectral, Georgia, serif',                                  google: 'Spectral:wght@400;500;700' },
    { key: 'bitter',           get name() { return tr('Bitter (slab da trattoria)', 'Bitter (trattoria slab)'); },    family: 'Bitter, Georgia, serif',                                    google: 'Bitter:wght@400;500;700' },
    { key: 'libre-caslon',     get name() { return tr('Libre Caslon (classico)', 'Libre Caslon (classic)'); },       family: '"Libre Caslon Text", Georgia, serif',                       google: 'Libre+Caslon+Text:wght@400;700' },
    { key: 'young-serif',      get name() { return tr('Young Serif (caldo, anni Settanta)', 'Young Serif (warm, seventies)'); }, family: '"Young Serif", Georgia, serif',                           google: 'Young+Serif' },
    { key: 'alegreya-sans',    get name() { return tr('Alegreya Sans (umanista)', 'Alegreya Sans (humanist)'); },      family: '"Alegreya Sans", system-ui, sans-serif',                    google: 'Alegreya+Sans:wght@400;500;700' },
    { key: 'schibsted',        get name() { return tr('Schibsted Grotesk (svizzero)', 'Schibsted Grotesk (Swiss)'); },  family: '"Schibsted Grotesk", system-ui, sans-serif',                google: 'Schibsted+Grotesk:wght@400;500;700' },
    { key: 'chivo',            get name() { return tr('Chivo (bar, listino)', 'Chivo (bar, price list)'); },          family: 'Chivo, system-ui, sans-serif',                              google: 'Chivo:wght@400;500;700' },
    { key: 'big-shoulders',    get name() { return tr('Big Shoulders (insegna)', 'Big Shoulders (signage)'); },       family: '"Big Shoulders Text", sans-serif',                         google: 'Big+Shoulders+Text:wght@400;600;800' },
    { key: 'courier-prime',    get name() { return tr('Courier Prime (macchina da scrivere)', 'Courier Prime (typewriter)'); }, family: '"Courier Prime", "Courier New", monospace',          google: 'Courier+Prime:wght@400;700' },
    { key: 'patrick-hand',     get name() { return tr('Patrick Hand (lavagna)', 'Patrick Hand (chalkboard)'); },        family: '"Patrick Hand", cursive',                                   google: 'Patrick+Hand' },
    // Storici: non più proposti, validi per chi li usa già
    { key: 'nunito',           get name() { return tr('Nunito (caldo)', 'Nunito (warm)'); },                family: 'Nunito, system-ui, sans-serif',                             google: 'Nunito:wght@400;600;700;800' },
    { key: 'lora',             get name() { return tr('Lora (serif morbido)', 'Lora (soft serif)'); },          family: 'Lora, Georgia, serif',                                      google: 'Lora:wght@400;500;700' },
    { key: 'dm-sans',          get name() { return tr('DM Sans (moderno)', 'DM Sans (modern)'); },             family: '"DM Sans", system-ui, sans-serif',                          google: 'DM+Sans:wght@400;500;600;700', legacy: true },
    { key: 'inter',            get name() { return tr('Inter (pulito)', 'Inter (clean)'); },                family: 'Inter, system-ui, sans-serif',                              google: 'Inter:wght@400;500;600;700', legacy: true },
    { key: 'poppins',          get name() { return tr('Poppins (geometrico)', 'Poppins (geometric)'); },          family: 'Poppins, system-ui, sans-serif',                            google: 'Poppins:wght@400;500;600;700', legacy: true },
    { key: 'lato',             get name() { return tr('Lato (versatile)', 'Lato (versatile)'); },              family: 'Lato, system-ui, sans-serif',                               google: 'Lato:wght@400;700;900', legacy: true },
    { key: 'playfair',         get name() { return tr('Playfair (serif elegante)', 'Playfair (elegant serif)'); },     family: '"Playfair Display", Georgia, serif',                        google: 'Playfair+Display:wght@400;500;700;900', legacy: true },
    { key: 'cormorant',        get name() { return tr('Cormorant (editoriale)', 'Cormorant (editorial)'); },        family: '"Cormorant Garamond", Georgia, serif',                      google: 'Cormorant+Garamond:wght@400;500;600;700', legacy: true },
    { key: 'oswald',           get name() { return tr('Oswald (condensato)', 'Oswald (condensed)'); },           family: 'Oswald, sans-serif',                                        google: 'Oswald:wght@400;500;600;700', legacy: true },
    { key: 'bebas-neue',       get name() { return tr('Bebas Neue (insegna)', 'Bebas Neue (signage)'); },          family: '"Bebas Neue", sans-serif',                                  google: 'Bebas+Neue', legacy: true },
    { key: 'caveat',           get name() { return tr('Caveat (manoscritto)', 'Caveat (handwritten)'); },          family: 'Caveat, cursive',                                           google: 'Caveat:wght@400;500;700', legacy: true },
    { key: 'permanent-marker', get name() { return tr('Permanent Marker (graffito)', 'Permanent Marker (graffiti)'); },   family: '"Permanent Marker", cursive',                               google: 'Permanent+Marker', legacy: true },
];

export const FONT_BY_KEY: Record<string, FontOption> =
    Object.fromEntries(AVAILABLE_FONTS.map(f => [f.key, f]));

/** Costruisce l'URL di Google Fonts CSS per un set di chiavi (deduplicato). */
export function buildGoogleFontsHref(keys: string[]): string | null {
    const families = Array.from(new Set(
        keys
            .map(k => FONT_BY_KEY[k]?.google)
            .filter((g): g is string => !!g)
    ));
    if (families.length === 0) return null;
    return `https://fonts.googleapis.com/css2?${families.map(f => `family=${f}`).join('&')}&display=swap`;
}
