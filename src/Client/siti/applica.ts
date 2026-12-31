import { applyPreset, LandingPreset } from '../landing/landingPresets';
import { LandingConfig, LandingSection, newSection, SectionType } from '../landing/landingConfig';
import { MenuTemplateDef } from '../menuTemplates';
import { TEMPLATE_FONT_KEY } from '../menuTheme';
import { SitoKey } from './elenco';

type Dati = Record<string, unknown>;
const sez = (type: SectionType, over: Dati = {}): LandingSection => ({ ...newSection(type), ...over } as LandingSection);

/**
 * Applica un sito d'autore: testi, foto, orari e contatti già inseriti restano dove sono.
 * A differenza dei modelli a sezioni qui non si perde niente: le sezioni che il sito non prevede
 * restano in fondo all'elenco e si vedono nella parte "libera" della pagina.
 */
export function applicaSito(sito: SitoKey, current: LandingConfig | null): LandingConfig {
    const bottoni: Record<SitoKey, [string, string]> = {
        tribunali: ['Le pizze', 'Prenota'], marea: ['Il pescato', 'Prenota'], brace: ['La griglia', 'Prenota'], bancone: ['Il listino', 'Chiama'],
        cambio: ['Vini e cucina', 'Prenota'], maiolica: ['Che si mangia', 'Prenota'], ortica: ['Il menù', 'Prenota'],
    };
    const [uno, due] = bottoni[sito];
    const preset: LandingPreset = {
        key: sito, label: sito, description: '', templateKey: sito,
        global: { site: sito, animation: 'subtle', actionBar: true, dividers: 'none' },
        build: () => [
            sez('announcement', { enabled: false }),
            sez('hero', {
                variant: 'image', showFacts: true, liveStatus: true, showTakeaway: true,
                buttons: [{ label: uno, action: 'menu', href: '' }, { label: due, action: due === 'Chiama' ? 'call' : 'reserve', href: '' }],
            }),
            sez('highlights', { title: '' }),
            sez('about', { title: '' }),
            sez('gallery', { title: '' }),
            sez('testimonials', { title: '', items: [] }),
            sez('hours', { title: 'Orari' }),
            sez('reservations', { title: 'Prenota un tavolo' }),
            sez('location', { title: 'Dove siamo' }),
            sez('contact', { title: 'Contatti' }),
        ],
    };
    const nuovo = applyPreset(preset, current);
    // il sito ha la sua impaginazione: striscia e categorie sono già dentro il menù
    const usati = new Set(nuovo.sections.map(s => s.id));
    const resto = (current?.sections || []).filter(s => !usati.has(s.id) && !['ticker', 'categories'].includes(s.type));
    return { ...nuovo, sections: [...nuovo.sections, ...resto].slice(0, 30) };
}

/** Colori e font del template, nei campi dello stile salvato (StyleDto). */
export const vesteTemplate = ({ palette: p }: MenuTemplateDef): Record<string, unknown> => ({
    backgroundGradient: [p.bg], cardBackground: p.card, primary: p.accent, textOnPrimary: p.accentText, textTitle: p.text, textBody: p.muted,
    secondaryColor: p.secondary, secondaryTextColor: p.secondaryText, heroBgColor: p.heroBg, heroOverlayOpacity: p.heroOverlay,
    font: TEMPLATE_FONT_KEY, cardStyle: 'soft',
});
