import React, { useMemo, useState } from 'react';
import {
    ArrowDown, ArrowUp, ChevronDown, Copy, Eye, EyeOff, GripVertical, Info, Plus, Search, Trash2, X,
} from 'lucide-react';
import { useData } from '../../../Context/DataContext';
import { useLoginContext } from '../../../Context/LoginContext';
import { useAiEnabled } from '../../../Hooks/useAiInsights';
import { FEATURE_ICONS } from '../../../Utilities/featureIcons';
import { IS_ADMIN, StyleDto } from '../../../types';
import {
    AboutSection, AnnouncementSection, buildInitialConfig, ButtonAction, CategoriesSection, configByteSize, ContactSection,
    duplicateSection, FeaturesSection, FONT_PAIRINGS, GallerySection, HeroSection, HighlightsSection, HoursSection,
    LandingButton, LANDING_MAX_BYTES, LandingConfig, LandingGlobal, LandingSection, LIMITS, LocationSection, newSection, OfferSection, parseLandingConfig,
    ReservationsSection, safeHttpsUrl, safeLinkHref, SECTION_META, SECTION_ORDER, SectionStyle, TestimonialsSection,
    TextSection, toVideoEmbed, VideoSection, WEEKDAYS,
} from '../../../Client/landing/landingConfig';
import {
    AiAssist, ColorInput, EditorEnvContext, ImageListEditor, ImageSlot, Segmented, SelectField, TextField, ToggleInput,
} from './EditorFields';
import { sitoInfo } from '../../../Client/siti/elenco';
import { useT } from '../../../uiLang';

/**
 * Editor del sito vetrina a sezioni (Dashboard → Personalizza Aspetto → Sezioni).
 * Impostazioni globali + elenco sezioni (riordino con frecce o trascinamento, duplica,
 * nascondi, elimina) con un pannello di modifica per ciascuna. Ogni modifica aggiorna
 * subito l'anteprima live via draftTheme.
 */

export type LandingUpdater = (fn: (cfg: LandingConfig) => LandingConfig) => void;

interface Props {
    draftTheme: StyleDto;
    updateThemeValue: (k: keyof StyleDto | string, v: any) => void;
    /** Aggiornamento funzionale del config (parte dal sito classico se non c'è ancora). */
    updateLanding: LandingUpdater;
}

type Patch<S> = Partial<S> | ((s: S) => Partial<S>);
type Upd<S> = (patch: Patch<S>) => void;

const urlError = (v: string, check: (v: string) => string | null, msg: string) => (v.trim() && !check(v) ? msg : null);

/** Nomi inglesi delle sezioni e dei giorni (solo per l'editor; i testi del sito restano quelli di landingConfig). */
const SECTION_META_EN: Record<LandingSection['type'], { label: string; description: string }> = {
    hero:         { label: 'Header (hero)', description: 'Photo, title and buttons at the top of the page' },
    announcement: { label: 'Announcement bar', description: 'Highlighted message above the page' },
    offer:        { label: 'Fixed-price deal', description: 'Aperitivo buffet, brunch or lunch menu: price, times and timeline' },
    about:        { label: 'About us', description: 'Your story with a photo' },
    gallery:      { label: 'Photo gallery', description: 'Up to 12 photos in a grid, mosaic or carousel' },
    features:     { label: 'Highlights', description: 'Boxes with icon, title and subtitle' },
    highlights:   { label: 'Featured dishes', description: 'Pick dishes from your menu' },
    categories:   { label: 'Menu (categories)', description: 'Menu categories with links' },
    ticker:       { label: 'Category ticker', description: 'Bar with the category names' },
    testimonials: { label: 'Reviews', description: 'Customer quotes with stars' },
    hours:        { label: 'Opening hours', description: 'Hours for each day of the week' },
    location:     { label: 'Find us', description: 'Address and Google Maps link' },
    reservations: { label: 'Reservations', description: 'Form or button to book' },
    contact:      { label: 'Contact & social', description: 'Phone, email, WhatsApp, social' },
    text:         { label: 'Free text', description: 'A title and a paragraph' },
    video:        { label: 'Video', description: 'YouTube or Vimeo video' },
};
const WEEKDAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// ─── Palette rapide ───────────────────────────────────────────────────────────

const COLOR_PRESETS: { label: string; en: string; bg: string; card: string; primary: string; onPrimary: string; secondary: string; onSecondary: string; title: string; body: string; hero: string }[] = [
    { label: 'Crema e terracotta', en: 'Cream & terracotta', bg: '#f7f1e6', card: '#fffaf1', primary: '#b4532a', onPrimary: '#ffffff', secondary: '#2f2a24', onSecondary: '#f7f1e6', title: '#2a2119', body: '#6b5d4f', hero: '#2a2119' },
    { label: 'Notte e oro', en: 'Night & gold', bg: '#111111', card: '#1b1b1b', primary: '#d4a64a', onPrimary: '#111111', secondary: '#f2ead8', onSecondary: '#111111', title: '#f5efe2', body: '#b9b09c', hero: '#000000' },
    { label: 'Bianco e verde', en: 'White & green', bg: '#ffffff', card: '#f5f7f4', primary: '#2f6b3f', onPrimary: '#ffffff', secondary: '#1d2a20', onSecondary: '#ffffff', title: '#16211a', body: '#5b6a60', hero: '#16211a' },
    { label: 'Mare', en: 'Seaside', bg: '#f3f7fa', card: '#ffffff', primary: '#1f5f8b', onPrimary: '#ffffff', secondary: '#0f2a3d', onSecondary: '#ffffff', title: '#0f2a3d', body: '#577083', hero: '#0f2a3d' },
    { label: 'Rosso pizzeria', en: 'Pizzeria red', bg: '#fff8f0', card: '#ffffff', primary: '#c62828', onPrimary: '#ffffff', secondary: '#1f6f3a', onSecondary: '#ffffff', title: '#231a14', body: '#6d5d50', hero: '#231a14' },
    { label: 'Rosa brunch', en: 'Brunch pink', bg: '#fff5f3', card: '#ffffff', primary: '#d9577a', onPrimary: '#ffffff', secondary: '#3b2a33', onSecondary: '#ffffff', title: '#3b2a33', body: '#7a6570', hero: '#3b2a33' },
];

// ─── Pannelli comuni ──────────────────────────────────────────────────────────

const Panel: React.FC<{ title: string; defaultOpen?: boolean; children: React.ReactNode; badge?: React.ReactNode }> = ({ title, defaultOpen, children, badge }) => {
    const [open, setOpen] = useState(!!defaultOpen);
    return (
        <div className="border rounded-xl bg-white">
            <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left">
                <span className="font-semibold text-sm text-gray-800 flex items-center gap-2">{title}{badge}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && <div className="px-4 pb-4 space-y-4">{children}</div>}
        </div>
    );
};

const StyleEditor: React.FC<{ st: SectionStyle; onChange: (st: SectionStyle) => void; noBg?: boolean }> = ({ st, onChange, noBg }) => {
    const t = useT();
    const set = <K extends keyof SectionStyle>(k: K, v: SectionStyle[K]) => onChange({ ...st, [k]: v });
    return (
        <details className="group rounded-lg border bg-slate-50">
            <summary className="cursor-pointer select-none px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-500 list-none flex items-center justify-between">
                {t('Stile della sezione', 'Section style')}
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-3 pb-3 space-y-3">
                {!noBg && (
                    <>
                        <Segmented label={t('Sfondo', 'Background')} value={st.bg} onChange={v => set('bg', v)} options={[
                            ['theme', t('Tema', 'Theme')], ['primary', t('Primario', 'Primary')], ['secondary', t('Secondario', 'Secondary')], ['custom', t('Colore', 'Colour')], ['image', t('Foto', 'Photo')],
                        ]} />
                        {st.bg === 'custom' && <ColorInput label={t('Colore di sfondo', 'Background colour')} value={st.bgColor} onChange={v => set('bgColor', v)} />}
                        {st.bg === 'image' && (
                            <>
                                <ImageSlot label={t('Foto di sfondo', 'Background photo')} image={st.bgImage} onChange={img => set('bgImage', img)} aspect="21 / 9" />
                                <div>
                                    <label className="label-style text-sm">{t('Velo scuro sulla foto', 'Dark overlay on photo')}: {Math.round(st.bgOverlay * 100)}%</label>
                                    <input type="range" min={0} max={90} value={Math.round(st.bgOverlay * 100)} onChange={e => set('bgOverlay', parseInt(e.target.value, 10) / 100)} className="w-full" />
                                </div>
                            </>
                        )}
                        {st.bg !== 'theme' && <p className="text-[11px] text-gray-400">{t('Il colore del testo si adatta da solo allo sfondo.', 'Text colour adapts to the background automatically.')}</p>}
                    </>
                )}
                <Segmented label={t('Spaziatura', 'Spacing')} value={st.spacing} onChange={v => set('spacing', v)} options={[['compact', t('Compatta', 'Compact')], ['normal', t('Normale', 'Normal')], ['airy', t('Ariosa', 'Airy')]]} />
                <SelectField label={t('Animazione allo scorrimento', 'Scroll animation')} value={st.animation} onChange={v => set('animation', v)} options={[
                    ['none', t('Nessuna', 'None')], ['fade', t('Dissolvenza', 'Fade')], ['slide-up', t('Sale dal basso', 'Rise from below')], ['slide-side', t('Entra di lato', 'Slide in from the side')], ['zoom', 'Zoom'], ['stagger', t('Elementi uno dopo l\'altro', 'Items one after another')],
                ]} />
                <Segmented label={t('Allineamento titolo', 'Title alignment')} value={st.titleAlign} onChange={v => set('titleAlign', v)} options={[['template', t('Come da template', 'As in template')], ['left', t('A sinistra', 'Left')], ['center', t('Centrato', 'Centred')]]} />
            </div>
        </details>
    );
};

const TitleFields: React.FC<{ s: { title: string; eyebrow: string }; up: (p: { title?: string; eyebrow?: string }) => void; titlePlaceholder?: string; action?: React.ReactNode }> = ({ s, up, titlePlaceholder, action }) => {
    const t = useT();
    return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
            <TextField label={t('Titolo', 'Title')} value={s.title} max={LIMITS.title} placeholder={titlePlaceholder} onChange={v => up({ title: v })} action={action} />
        </div>
        <TextField label={t('Sopratitolo', 'Eyebrow')} value={s.eyebrow} max={LIMITS.short} placeholder={t('facoltativo', 'optional')} onChange={v => up({ eyebrow: v })} />
    </div>
    );
};

// ─── Editor per tipo di sezione ───────────────────────────────────────────────

const actionLabels = (t: (it: string, en: string) => string): [ButtonAction, string][] => [
    ['menu', t('Apri il menù', 'Open the menu')], ['reserve', t('Prenota (va al modulo)', 'Book (goes to the form)')], ['call', t('Chiama il locale', 'Call the venue')], ['whatsapp', 'WhatsApp'], ['takeaway', t('Asporto', 'Takeaway')], ['link', t('Link esterno', 'External link')],
];

/** Pulsanti (intestazione, formula): testo, azione e link. */
const ButtonsEditor: React.FC<{ buttons: LandingButton[]; draft: StyleDto; update: (fn: (list: LandingButton[]) => LandingButton[]) => void }> = ({ buttons, draft, update }) => {
    const t = useT();
    const d: any = draft;
    return (
        <div className="space-y-2">
            <p className="label-style text-sm">{t('Pulsanti', 'Buttons')} (max {LIMITS.heroButtons})</p>
            {buttons.map((b, i) => {
                const setB = (patch: Partial<typeof b>) => update(list => list.map((x, k) => (k === i ? { ...x, ...patch } : x)));
                return (
                    <div key={i} className="p-3 bg-slate-50 border rounded-lg space-y-2">
                        <div className="flex gap-2">
                            <input type="text" value={b.label} maxLength={LIMITS.label} onChange={e => setB({ label: e.target.value })} className="input-style flex-1 min-w-0" placeholder={t('Testo del pulsante', 'Button text')} aria-label={t(`Testo pulsante ${i + 1}`, `Button ${i + 1} text`)} />
                            <button type="button" onClick={() => update(list => list.filter((_, k) => k !== i))} className="p-2 text-gray-400 hover:text-red-600" aria-label={t('Rimuovi pulsante', 'Remove button')}><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <select value={b.action} onChange={e => setB({ action: e.target.value as ButtonAction })} className="input-style" aria-label={t(`Azione pulsante ${i + 1}`, `Button ${i + 1} action`)}>
                            {actionLabels(t).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                        {b.action === 'link' && (
                            <TextField label={t('Indirizzo del link', 'Link address')} value={b.href} max={LIMITS.url} placeholder="https://…" onChange={v => setB({ href: v })}
                                error={urlError(b.href, safeLinkHref, t('Usa un link che inizia con https://', 'Use a link starting with https://'))} />
                        )}
                        {b.action === 'call' && !d.phone && <p className="text-[11px] text-amber-600">{t('Aggiungi il telefono nel tab Contenuti, altrimenti il pulsante non compare.', "Add the phone number in the Content tab, otherwise the button won't appear.")}</p>}
                        {b.action === 'whatsapp' && !d.whatsapp && <p className="text-[11px] text-amber-600">{t('Aggiungi il numero WhatsApp nel tab Contenuti.', 'Add the WhatsApp number in the Content tab.')}</p>}
                    </div>
                );
            })}
            {buttons.length < LIMITS.heroButtons && (
                <button type="button" onClick={() => update(list => [...list, { label: '', action: 'menu', href: '' }])} className="btn-secondary text-sm w-full justify-center flex items-center gap-2">
                    <Plus className="w-4 h-4" /> {t('Aggiungi pulsante', 'Add button')}
                </button>
            )}
        </div>
    );
};

const HeroEditor: React.FC<{ s: HeroSection; up: Upd<HeroSection>; draft: StyleDto }> = ({ s, up, draft }) => {
    const t = useT();
    const d: any = draft;
    return (
        <>
            <SelectField label={t('Tipo di intestazione', 'Header type')} value={s.variant} onChange={v => up({ variant: v })} options={[
                ['template', t('Come da template', 'As in template')], ['image', t('Foto a tutta pagina con velo', 'Full-page photo with overlay')], ['split', t('Foto e testo affiancati', 'Photo and text side by side')], ['slideshow', t('Presentazione (fino a 5 foto)', 'Slideshow (up to 5 photos)')], ['minimal', t('Solo testo', 'Text only')],
                ['editorial', t('Editoriale: foto panoramica sopra e titolo sotto', 'Editorial: wide photo above, title below')], ['split-full', t('50/50 a tutta altezza (senza margini sulla foto)', '50/50 full height (no margins on the photo)')], ['arch', t('Arco architettonico con foto al centro', 'Architectural arch with photo in the centre')],
                ['poster', t('Manifesto: nome enorme e foto sfalsata', 'Poster: huge name and offset photo')], ['card', t("Cartoncino del menu con l'indice delle sezioni", 'Menu card with the section index')], ['board', t('Lavagna o bacheca con le voci del menù', 'Chalkboard or noticeboard with menu items')],
            ]} />
            <TextField
                label={t('Titolo', 'Title')} value={s.title} max={LIMITS.title} placeholder={draft.restaurantName || t('Nome del locale', 'Venue name')}
                hint={t('Vuoto = nome del locale', 'Empty = venue name')}
                onChange={v => up({ title: v })}
                action={<AiAssist kind="hero" hasText={!!(s.title.trim() || s.subtitle.trim())} onResult={r => up({ title: r.title, subtitle: r.text })} />}
            />
            <TextField label={t('Sottotitolo', 'Subtitle')} value={s.subtitle} max={LIMITS.subtitle} multiline rows={2} placeholder={d.description || t('Una frase che vi descrive', 'A sentence that describes you')} hint={t('Vuoto = descrizione breve del tab Contenuti', 'Empty = short description from the Content tab')} onChange={v => up({ subtitle: v })} />
            {s.variant === 'slideshow' ? (
                <>
                    <ImageListEditor label={t('Foto della presentazione', 'Slideshow photos')} items={s.images} max={LIMITS.heroImages} update={fn => up(cur => ({ images: fn(cur.images) }))} />
                    <div>
                        <label className="label-style text-sm">{t(`Cambio foto ogni ${s.interval} secondi`, `Change photo every ${s.interval} seconds`)}</label>
                        <input type="range" min={3} max={15} value={s.interval} onChange={e => up({ interval: parseInt(e.target.value, 10) })} className="w-full" />
                    </div>
                </>
            ) : s.variant !== 'minimal' && (
                <ImageSlot label={t('Foto', 'Photo')} image={s.images[0] || null} onChange={img => up(cur => ({ images: img ? [img, ...cur.images.slice(1)] : cur.images.slice(1) }))} />
            )}
            <ButtonsEditor buttons={s.buttons} draft={draft} update={fn => up(cur => ({ buttons: fn(cur.buttons) }))} />
            <ToggleInput label={t('Pulsante "Asporto"', '"Takeaway" button')} checked={s.showTakeaway} onChange={v => up({ showTakeaway: v })} />
            <ToggleInput label={t('Indirizzo e orari sopra il titolo', 'Address and hours above the title')} checked={s.showFacts} onChange={v => up({ showFacts: v })} />
            <ToggleInput
                label={t('Avviso "Aperto ora · chiude alle…"', '"Open now · closes at…" notice')}
                checked={s.liveStatus}
                onChange={v => up({ liveStatus: v })}
                description={t("Calcolato sull'ora italiana dagli orari della sezione Orari (anche dopo mezzanotte). Se gli orari non si leggono, non compare.", "Based on Italian time and the hours in the Opening hours section (also after midnight). Hidden if the hours can't be read.")}
            />
            <ImageSlot label={t('Logo sopra il titolo (facoltativo)', 'Logo above the title (optional)')} image={s.logo} onChange={img => up({ logo: img })} aspect="3 / 1" />
            {s.logo && <Segmented label={t('Grandezza del logo', 'Logo size')} value={s.logoSize} onChange={v => up({ logoSize: v })} options={[['small', t('Piccolo', 'Small')], ['medium', t('Medio', 'Medium')], ['large', t('Grande', 'Large')]]} />}
            {s.logo && <p className="text-[11px] text-gray-400 -mt-2">{t('Meglio un PNG con fondo trasparente. Se la descrizione è vuota si usa il nome del locale.', 'A PNG with a transparent background works best. If the description is empty, the venue name is used.')}</p>}
            {(s.variant === 'image' || s.variant === 'slideshow' || s.variant === 'template') && (
                <>
                    <ColorInput label={t('Colore del velo sulla foto', 'Photo overlay colour')} value={s.overlayColor} emptyLabel={t('Come il colore hero', 'Same as hero colour')} onChange={v => up({ overlayColor: v })} />
                    <Segmented label={t('Velo', 'Overlay')} value={s.scrim} onChange={v => up({ scrim: v })} options={[['flat', t('Uniforme', 'Even')], ['fade', t('Sfumato verso il testo', 'Fading towards the text')]]} />
                    <div>
                        <div className="flex items-center justify-between">
                            <label className="label-style text-sm">{t('Opacità del velo', 'Overlay opacity')}: {Math.round((s.overlayOpacity ?? d.heroOverlayOpacity ?? 0.6) * 100)}%</label>
                            {s.overlayOpacity !== null && <button type="button" onClick={() => up({ overlayOpacity: null })} className="text-xs font-semibold text-gray-500 hover:text-gray-800">{t('Reimposta', 'Reset')}</button>}
                        </div>
                        <input type="range" min={0} max={100} value={Math.round((s.overlayOpacity ?? d.heroOverlayOpacity ?? 0.6) * 100)} onChange={e => up({ overlayOpacity: parseInt(e.target.value, 10) / 100 })} className="w-full" />
                    </div>
                </>
            )}
            <Segmented label={t('Allineamento testo', 'Text alignment')} value={s.align} onChange={v => up({ align: v })} options={[['template', t('Come da template', 'As in template')], ['left', t('A sinistra', 'Left')], ['center', t('Centrato', 'Centred')]]} />
            <Segmented label={t('Altezza', 'Height')} value={s.height} onChange={v => up({ height: v })} options={[['medium', t('Media', 'Medium')], ['large', t('Grande', 'Large')], ['full', t('Tutto schermo', 'Full screen')]]} />
        </>
    );
};

const AboutEditor: React.FC<{ s: AboutSection; up: Upd<AboutSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} action={<AiAssist kind="about" hasText={!!s.text.trim()} onResult={r => up({ title: r.title || s.title, text: r.text })} />} />
        <TextField label={t('Testo', 'Text')} value={s.text} max={LIMITS.text} multiline rows={6} placeholder={t('Chi siete, da dove venite, cosa vi rende speciali…', 'Who you are, where you come from, what makes you special…')} hint={t('Lascia una riga vuota per andare a capo con un nuovo paragrafo', 'Leave a blank line to start a new paragraph')} onChange={v => up({ text: v })} />
        <ImageSlot label={t('Foto', 'Photo')} image={s.image} onChange={img => up({ image: img })} aspect="4 / 3" />
        <SelectField label={t('Impaginazione', 'Layout')} value={s.variant} onChange={v => up({ variant: v })} options={[['side', t('Foto a lato del testo', 'Photo beside the text')], ['editorial', t('Editoriale: foto larga e capolettera', 'Editorial: wide photo and drop cap')], ['note', t('Biglietto scritto a mano con foto appuntata', 'Handwritten note with pinned photo')]]} />
        {s.variant === 'side' && <Segmented label={t('Posizione della foto', 'Photo position')} value={s.imagePosition} onChange={v => up({ imagePosition: v })} options={[['left', t('A sinistra', 'Left')], ['right', t('A destra', 'Right')]]} />}
    </>
    );
};

const GalleryEditor: React.FC<{ s: GallerySection; up: Upd<GallerySection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <SelectField label={t('Disposizione', 'Arrangement')} value={s.layout} onChange={v => up({ layout: v })} options={[['grid', t('Griglia', 'Grid')], ['masonry', t('Mosaico', 'Mosaic')], ['carousel', t('Carosello', 'Carousel')], ['lookbook', t('Diario fotografico (lookbook)', 'Photo journal (lookbook)')], ['filmstrip', t('Provino a contatto (pellicola)', 'Contact sheet (film strip)')], ['collage', t('Collage con didascalie numerate', 'Collage with numbered captions')]]} />
        <ImageListEditor label={t('Foto', 'Photo')} items={s.items} max={LIMITS.gallery} withCaption update={fn => up(cur => ({ items: fn(cur.items) }))} />
        <ToggleInput label={t('Foto a schermo intero', 'Full-screen photos')} checked={s.lightbox} onChange={v => up({ lightbox: v })} description={t('Un tocco sulla foto la ingrandisce, con frecce e scorrimento col dito', 'Tapping a photo enlarges it, with arrows and swipe')} />
    </>
    );
};

const OfferEditor: React.FC<{ s: OfferSection; up: Upd<OfferSection>; draft: StyleDto }> = ({ s, up, draft }) => {
    const t = useT();
    const setSlot = (i: number, patch: Partial<OfferSection['slots'][number]>) =>
        up(cur => ({ slots: cur.slots.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
    return (
        <>
            <TitleFields s={s} up={up} titlePlaceholder={t('es. Apericena, Brunch della domenica, Menù pranzo', 'e.g. Aperitivo buffet, Sunday brunch, Lunch menu')} />
            <TextField label={t('Cosa comprende', "What's included")} value={s.text} max={LIMITS.text} multiline rows={3} placeholder={t('es. Stuzzichini caldi e freddi, affettati, formaggi e fritti preparati al momento.', 'e.g. Hot and cold nibbles, cured meats, cheeses and freshly fried bites.')} onChange={v => up({ text: v })} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <TextField label={t('Prezzo', 'Price')} value={s.price} max={LIMITS.label} placeholder="14 €" onChange={v => up({ price: v })} />
                <div className="sm:col-span-2">
                    <TextField label={t('Condizioni', 'Conditions')} value={s.priceNote} max={LIMITS.short} placeholder={t('a persona · bevande escluse · min. 2', 'per person · drinks excluded · min. 2')} onChange={v => up({ priceNote: v })} />
                </div>
            </div>
            <TextField
                label={t('Orario della formula', 'Deal hours')} value={s.time} max={LIMITS.dayText} placeholder="18:00–22:00"
                hint={t('Mentre è in corso, l\'intestazione con l\'avviso orari aggiunge "fino alle…"', 'While it is running, the header with the hours notice adds "until…"')}
                onChange={v => up({ time: v })}
            />
            <div className="space-y-2">
                <p className="label-style text-sm">{t('Linea del tempo della serata', 'Evening timeline')} (max {LIMITS.offerSlots})</p>
                {s.slots.map((x, i) => (
                    <div key={i} className="flex flex-wrap items-center gap-2 p-2 bg-slate-50 border rounded-lg">
                        <input type="text" value={x.label} maxLength={LIMITS.label} onChange={e => setSlot(i, { label: e.target.value })} className="input-style flex-1 min-w-[8rem]" placeholder="Aperitivo" aria-label={t(`Nome fascia ${i + 1}`, `Slot ${i + 1} name`)} />
                        <input type="time" value={x.start} onChange={e => setSlot(i, { start: e.target.value })} className="input-style w-[7.5rem]" aria-label={t(`Inizio fascia ${i + 1}`, `Slot ${i + 1} start`)} />
                        <span className="text-gray-400" aria-hidden="true">–</span>
                        <input type="time" value={x.end} onChange={e => setSlot(i, { end: e.target.value })} className="input-style w-[7.5rem]" aria-label={t(`Fine fascia ${i + 1}`, `Slot ${i + 1} end`)} />
                        <button type="button" onClick={() => up(cur => ({ slots: cur.slots.filter((_, k) => k !== i) }))} className="p-2 text-gray-400 hover:text-red-600" aria-label={t(`Rimuovi fascia ${i + 1}`, `Remove slot ${i + 1}`)}><Trash2 className="w-4 h-4" /></button>
                    </div>
                ))}
                {s.slots.length < LIMITS.offerSlots && (
                    <button type="button" onClick={() => up(cur => ({ slots: [...cur.slots, { label: '', start: '18:00', end: '20:00' }] }))} className="btn-secondary text-sm w-full justify-center flex items-center gap-2">
                        <Plus className="w-4 h-4" /> {t('Aggiungi fascia', 'Add slot')}
                    </button>
                )}
                <ToggleInput label={t('Aggiungi l\'orario del locale', "Add the venue's hours")} checked={s.venueHours} onChange={v => up({ venueHours: v })} description={t("Riga «Il locale» con l'orario di oggi, presa dalla sezione Orari", "“The venue” row with today's hours, taken from the Opening hours section")} />
                <p className="text-[11px] text-gray-400">{t("Se la fine è prima dell'inizio (es. 18:00–01:00) vale fino al giorno dopo. Il segno «adesso» segue l'ora italiana.", 'If the end is before the start (e.g. 18:00–01:00) it runs into the next day. The “now” marker follows Italian time.')}</p>
            </div>
            <ImageSlot label={t('Foto', 'Photo')} image={s.image} onChange={img => up({ image: img })} aspect="4 / 3" />
            <Segmented label={t('Impaginazione', 'Layout')} value={s.layout} onChange={v => up({ layout: v })} options={[['stage', t('Foto a tutta larghezza', 'Full-width photo')], ['side', t('Foto a lato', 'Photo on the side')]]} />
            <ButtonsEditor buttons={s.buttons} draft={draft} update={fn => up(cur => ({ buttons: fn(cur.buttons) }))} />
        </>
    );
};

const FeaturesEditor: React.FC<{ s: FeaturesSection; up: Upd<FeaturesSection>; primary: string }> = ({ s, up, primary }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} titlePlaceholder={t('Vuoto = nessun titolo', 'Empty = no title')} />
        <div className="space-y-3">
            {s.items.map((f, i) => {
                const setF = (patch: Partial<typeof f>) => up(cur => ({ items: cur.items.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
                return (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Box {i + 1}</p>
                            <button type="button" onClick={() => up(cur => ({ items: cur.items.filter((_, k) => k !== i) }))} className="p-1 text-gray-400 hover:text-red-600" aria-label={t('Rimuovi box', 'Remove box')}><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-8 gap-1 p-2 bg-white border rounded-lg max-h-32 overflow-y-auto" role="radiogroup" aria-label={t('Icona', 'Icon')}>
                            {FEATURE_ICONS.map(({ key, label, Cmp }) => (
                                <button key={key} type="button" role="radio" aria-checked={f.icon === key} title={label} onClick={() => setF({ icon: key })}
                                    className={`aspect-square flex items-center justify-center rounded-md ${f.icon === key ? 'text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                                    style={f.icon === key ? { backgroundColor: primary } : undefined}>
                                    <Cmp className="w-4 h-4" />
                                </button>
                            ))}
                        </div>
                        <input type="text" value={f.title} maxLength={LIMITS.title} onChange={e => setF({ title: e.target.value })} className="input-style" placeholder={t('Titolo', 'Title')} aria-label={t('Titolo del box', 'Box title')} />
                        <input type="text" value={f.sub} maxLength={LIMITS.short} onChange={e => setF({ sub: e.target.value })} className="input-style" placeholder={t('Sottotitolo', 'Subtitle')} aria-label={t('Sottotitolo del box', 'Box subtitle')} />
                    </div>
                );
            })}
        </div>
        {s.items.length < LIMITS.features && (
            <button type="button" onClick={() => up(cur => ({ items: [...cur.items, { icon: 'star', title: '', sub: '' }] }))} className="btn-secondary text-sm w-full justify-center flex items-center gap-2"><Plus className="w-4 h-4" /> {t('Aggiungi box', 'Add box')}</button>
        )}
    </>
    );
};

/** Scambia due piatti per id: `productIds` può contenere piatti eliminati che nell'elenco non compaiono. */
const swapIds = (ids: number[], x: number, y: number): number[] => {
    const a = [...ids];
    const i = a.indexOf(x), j = a.indexOf(y);
    if (i < 0 || j < 0) return ids;
    [a[i], a[j]] = [a[j], a[i]];
    return a;
};

const HighlightsEditor: React.FC<{ s: HighlightsSection; up: Upd<HighlightsSection> }> = ({ s, up }) => {
    const t = useT();
    const { productsMap, categoriesMap } = useData();
    const [q, setQ] = useState('');
    const all = useMemo(() => Array.from(productsMap.values()).filter(p => p.id > 0), [productsMap]);
    const found = all.filter(p => !s.productIds.includes(p.id) && p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 30);
    const selected = s.productIds.map(id => productsMap.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
    const full = s.productIds.length >= LIMITS.highlights;
    return (
        <>
            <TitleFields s={s} up={up} />
            <SelectField label={t('Disposizione', 'Arrangement')} value={s.layout} onChange={v => up({ layout: v })} options={[['cards', t('Schede con foto', 'Cards with photos')], ['list', t('Elenco', 'List')], ['menu', t('Menù stampato su due colonne', 'Printed two-column menu')], ['polaroid', t('Polaroid sul bancone', 'Polaroids on the counter')], ['index', t('Indice numerato (stile svizzero)', 'Numbered index (Swiss style)')]]} />
            <ToggleInput label={t('Mostra i prezzi', 'Show prices')} checked={s.showPrices} onChange={v => up({ showPrices: v })} />
            <div>
                <p className="label-style text-sm">{t('Piatti scelti', 'Selected dishes')} ({s.productIds.length}/{LIMITS.highlights})</p>
                {selected.length === 0 && <p className="text-xs text-gray-400 mt-1">{t('Nessun piatto scelto: la sezione non compare sul sito.', "No dishes selected: the section won't appear on the site.")}</p>}
                <ul className="mt-1 space-y-1">
                    {selected.map((p, i) => (
                        <li key={p.id} className="flex items-center gap-2 p-2 bg-slate-50 border rounded-lg text-sm">
                            <span className="flex-1 min-w-0 truncate">{p.name}{!p.available && <span className="text-[11px] text-amber-600 ml-2">{t('(non disponibile, nascosto)', '(unavailable, hidden)')}</span>}</span>
                            <button type="button" disabled={i === 0} onClick={() => up(cur => ({ productIds: swapIds(cur.productIds, p.id, selected[i - 1].id) }))} className="p-1 text-gray-500 disabled:opacity-30" aria-label={t('Sposta su', 'Move up')}><ArrowUp className="w-4 h-4" /></button>
                            <button type="button" disabled={i === selected.length - 1} onClick={() => up(cur => ({ productIds: swapIds(cur.productIds, p.id, selected[i + 1].id) }))} className="p-1 text-gray-500 disabled:opacity-30" aria-label={t('Sposta giù', 'Move down')}><ArrowDown className="w-4 h-4" /></button>
                            <button type="button" onClick={() => up(cur => ({ productIds: cur.productIds.filter(x => x !== p.id) }))} className="p-1 text-gray-400 hover:text-red-600" aria-label={t(`Togli ${p.name}`, `Remove ${p.name}`)}><X className="w-4 h-4" /></button>
                        </li>
                    ))}
                </ul>
            </div>
            {!full && (
                <div>
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="search" value={q} onChange={e => setQ(e.target.value)} className="input-style pl-9" placeholder={t('Cerca un piatto del menu…', 'Search a menu dish…')} aria-label={t('Cerca un piatto', 'Search a dish')} />
                    </div>
                    <ul className="mt-1 max-h-52 overflow-y-auto border rounded-lg divide-y bg-white">
                        {found.length === 0 && <li className="p-3 text-xs text-gray-400">{t('Nessun piatto trovato.', 'No dishes found.')}</li>}
                        {found.map(p => (
                            <li key={p.id}>
                                <button type="button" onClick={() => up(cur => ({ productIds: cur.productIds.includes(p.id) || cur.productIds.length >= LIMITS.highlights ? cur.productIds : [...cur.productIds, p.id] }))} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center gap-2">
                                    <Plus className="w-3.5 h-3.5 text-gray-400" />
                                    <span className="flex-1 truncate">{p.name}</span>
                                    <span className="text-[11px] text-gray-400 truncate max-w-[40%]">{categoriesMap.get(p.idCategory)?.name}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </>
    );
};

const TestimonialsEditor: React.FC<{ s: TestimonialsSection; up: Upd<TestimonialsSection> }> = ({ s, up }) => {
    const tl = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <p className="text-[11px] text-gray-400 flex gap-1.5"><Info className="w-3.5 h-3.5 shrink-0 mt-px" /> {tl('Pubblica solo recensioni reali dei tuoi clienti.', 'Only publish genuine reviews from your customers.')}</p>
        {s.items.map((t, i) => {
            const setT = (patch: Partial<typeof t>) => up(cur => ({ items: cur.items.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
            return (
                <div key={i} className="p-3 bg-slate-50 border rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{tl('Recensione', 'Review')} {i + 1}</p>
                        <button type="button" onClick={() => up(cur => ({ items: cur.items.filter((_, k) => k !== i) }))} className="p-1 text-gray-400 hover:text-red-600" aria-label={tl('Rimuovi recensione', 'Remove review')}><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <textarea value={t.text} maxLength={LIMITS.quote} rows={3} onChange={e => setT({ text: e.target.value })} className="input-style" placeholder={tl('Testo della recensione', 'Review text')} aria-label={tl('Testo della recensione', 'Review text')} />
                    <div className="flex gap-2">
                        <input type="text" value={t.author} maxLength={LIMITS.author} onChange={e => setT({ author: e.target.value })} className="input-style flex-1 min-w-0" placeholder={tl('Nome (es. Giulia, Google)', 'Name (e.g. Giulia, Google)')} aria-label={tl('Autore', 'Author')} />
                        <select value={t.stars} onChange={e => setT({ stars: parseInt(e.target.value, 10) })} className="input-style w-28" aria-label={tl('Stelle', 'Stars')}>
                            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
                        </select>
                    </div>
                </div>
            );
        })}
        {s.items.length < LIMITS.testimonials && (
            <button type="button" onClick={() => up(cur => ({ items: [...cur.items, { text: '', author: '', stars: 5 }] }))} className="btn-secondary text-sm w-full justify-center flex items-center gap-2"><Plus className="w-4 h-4" /> {tl('Aggiungi recensione', 'Add review')}</button>
        )}
    </>
    );
};

const HoursEditor: React.FC<{ s: HoursSection; up: Upd<HoursSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <div className="space-y-2">
            {s.days.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span className="w-20 text-sm font-semibold text-gray-700 shrink-0">{t(WEEKDAYS[i], WEEKDAYS_EN[i])}</span>
                    <label className="flex items-center gap-1 text-xs text-gray-600 shrink-0">
                        <input type="checkbox" checked={d.closed} onChange={e => up(cur => ({ days: cur.days.map((x, k) => (k === i ? { ...x, closed: e.target.checked } : x)) }))} className="w-4 h-4" />
                        {t('Chiuso', 'Closed')}
                    </label>
                    <input type="text" value={d.text} maxLength={LIMITS.dayText} disabled={d.closed} onChange={e => up(cur => ({ days: cur.days.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)) }))} className="input-style flex-1 min-w-0 disabled:opacity-50" placeholder="12:00–15:00 · 19:00–23:00" aria-label={t(`Orari ${WEEKDAYS[i]}`, `Hours ${WEEKDAYS_EN[i]}`)} />
                </div>
            ))}
        </div>
        <button type="button" onClick={() => up(cur => ({ days: cur.days.map(() => ({ ...cur.days[0] })) }))} className="text-xs font-semibold text-gray-600 hover:text-gray-900 underline underline-offset-2">
            {t('Copia gli orari del lunedì su tutti i giorni', "Copy Monday's hours to every day")}
        </button>
        <TextField label={t('Nota', 'Note')} value={s.note} max={LIMITS.short} placeholder={t('es. Cucina aperta fino alle 22:30', 'e.g. Kitchen open until 22:30')} onChange={v => up({ note: v })} />
    </>
    );
};

const LocationEditor: React.FC<{ s: LocationSection; up: Upd<LocationSection>; draft: StyleDto; setStyle: Props['updateThemeValue'] }> = ({ s, up, draft, setStyle }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <TextField label={t('Indirizzo (lo stesso del tab Contenuti)', 'Address (same as in the Content tab)')} value={draft.address || ''} max={200} onChange={v => setStyle('address', v)} placeholder="Via Roma 1, Milano" hint={t('Il pulsante apre Google Maps con questo indirizzo', 'The button opens Google Maps at this address')} />
        <TextField label={t('Indicazioni', 'Directions')} value={s.text} max={LIMITS.subtitle} multiline rows={2} placeholder={t('es. Parcheggio gratuito sul retro', 'e.g. Free parking at the back')} onChange={v => up({ text: v })} />
        <ToggleInput label={t('Mostra la mappa', 'Show the map')} checked={s.showMap} onChange={v => up({ showMap: v })} description={t('Incorpora Google Maps nella pagina (Google può impostare i suoi cookie)', 'Embeds Google Maps in the page (Google may set its own cookies)')} />
    </>
    );
};

const ReservationsEditor: React.FC<{ s: ReservationsSection; up: Upd<ReservationsSection>; bookingOn: boolean }> = ({ s, up, bookingOn }) => {
    const t = useT();
    return (
    <>
        {!bookingOn && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">{t('Le prenotazioni online sono disattivate nelle impostazioni globali: la sezione non compare.', "Online reservations are turned off in the general settings: the section won't appear.")}</p>}
        <TitleFields s={s} up={up} titlePlaceholder={t('Prenota un tavolo', 'Book a table')} />
        <TextField label={t('Testo', 'Text')} value={s.text} max={LIMITS.subtitle} multiline rows={2} onChange={v => up({ text: v })} />
        <Segmented label={t('Mostra', 'Show')} value={s.mode} onChange={v => up({ mode: v })} options={[['form', t('Il modulo completo', 'The full form')], ['button', t('Un pulsante che apre il modulo', 'A button that opens the form')]]} />
    </>
    );
};

const ContactEditor: React.FC<{ s: ContactSection; up: Upd<ContactSection>; draft: StyleDto; setStyle: Props['updateThemeValue'] }> = ({ s, up, draft, setStyle }) => {
    const t = useT();
    const d: any = draft;
    const socialErr = (v: string) => urlError(v, safeHttpsUrl, t('Link non valido', 'Invalid link'));
    return (
        <>
            <TitleFields s={s} up={up} />
            <p className="text-[11px] text-gray-400 flex gap-1.5"><Info className="w-3.5 h-3.5 shrink-0 mt-px" /> {t('Telefono, WhatsApp, orari e social sono gli stessi del tab Contenuti.', 'Phone, WhatsApp, hours and social links are the same as in the Content tab.')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextField label={t('Telefono', 'Phone')} value={d.phone || ''} max={40} inputMode="tel" onChange={v => setStyle('phone', v)} />
                <TextField label="WhatsApp" value={d.whatsapp || ''} max={40} inputMode="tel" placeholder="+39 333 123 4567" onChange={v => setStyle('whatsapp', v)} />
                <TextField label="Email" value={s.email} max={LIMITS.author} placeholder="info@…" onChange={v => up({ email: v })} />
                <TextField label="Instagram" value={d.instagramUrl || ''} max={LIMITS.url} placeholder="https://instagram.com/…" onChange={v => setStyle('instagramUrl', v)} error={socialErr(d.instagramUrl || '')} />
                <TextField label="Facebook" value={d.facebookUrl || ''} max={LIMITS.url} placeholder="https://facebook.com/…" onChange={v => setStyle('facebookUrl', v)} error={socialErr(d.facebookUrl || '')} />
                <TextField label="TikTok" value={d.tiktokUrl || ''} max={LIMITS.url} placeholder="https://tiktok.com/@…" onChange={v => setStyle('tiktokUrl', v)} error={socialErr(d.tiktokUrl || '')} />
                <TextField label="TripAdvisor" value={s.tripadvisorUrl} max={LIMITS.url} placeholder="https://www.tripadvisor.it/…" onChange={v => up({ tripadvisorUrl: v })} error={socialErr(s.tripadvisorUrl)} />
            </div>
            <ToggleInput label={t('Mostra gli orari', 'Show opening hours')} checked={s.showHours} onChange={v => up({ showHours: v })} />
            {s.showHours && <TextField label={t('Orari (testo breve)', 'Opening hours (short text)')} value={d.openingHours || ''} max={200} placeholder={t('Tutti i giorni 18:00 – 23:00', 'Every day 18:00 – 23:00')} onChange={v => setStyle('openingHours', v)} />}
        </>
    );
};

const AnnouncementEditor: React.FC<{ s: AnnouncementSection; up: Upd<AnnouncementSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <p className="text-[11px] text-gray-400">{t('La barra appare sempre in cima alla pagina, sopra il menu.', 'The bar always appears at the top of the page, above the menu.')}</p>
        <TextField label={t('Avviso', 'Notice')} value={s.text} max={LIMITS.short} placeholder={t('es. Domenica aperti anche a pranzo', 'e.g. Open for lunch on Sundays too')} onChange={v => up({ text: v })}
            action={<AiAssist kind="announcement" hasText={!!s.text.trim()} onResult={r => up({ text: r.text })} />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField label={t('Testo del link', 'Link text')} value={s.linkLabel} max={LIMITS.label} placeholder={t('Scopri di più', 'Learn more')} onChange={v => up({ linkLabel: v })} />
            <TextField label={t('Link (facoltativo)', 'Link (optional)')} value={s.href} max={LIMITS.url} placeholder="https://…" onChange={v => up({ href: v })} error={urlError(s.href, safeHttpsUrl, t('Usa un link che inizia con https://', 'Use a link starting with https://'))} />
        </div>
        <ColorInput label={t('Colore di sfondo', 'Background colour')} value={s.bgColor} emptyLabel={t('Colore secondario', 'Secondary colour')} onChange={v => up({ bgColor: v })} />
        <ColorInput label={t('Colore del testo', 'Text colour')} value={s.textColor} emptyLabel={t('Automatico', 'Automatic')} onChange={v => up({ textColor: v })} />
    </>
    );
};

const TextEditor: React.FC<{ s: TextSection; up: Upd<TextSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <TextField label={t('Testo', 'Text')} value={s.text} max={LIMITS.text} multiline rows={6} hint={t('Lascia una riga vuota per un nuovo paragrafo', 'Leave a blank line for a new paragraph')} onChange={v => up({ text: v })} />
    </>
    );
};

const VideoEditor: React.FC<{ s: VideoSection; up: Upd<VideoSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} />
        <TextField label={t('Link del video (YouTube o Vimeo)', 'Video link (YouTube or Vimeo)')} value={s.videoUrl} max={LIMITS.url} placeholder="https://www.youtube.com/watch?v=…" onChange={v => up({ videoUrl: v })}
            error={urlError(s.videoUrl, toVideoEmbed, t('Link non riconosciuto: incolla un video di YouTube o Vimeo', 'Link not recognised: paste a YouTube or Vimeo video'))}
            hint={s.videoUrl.trim() ? t('Video riconosciuto: verrà mostrato in modalità privacy (senza cookie di profilazione)', 'Video recognised: it will be shown in privacy mode (no tracking cookies)') : undefined} />
        <TextField label={t('Didascalia', 'Caption')} value={s.caption} max={LIMITS.short} onChange={v => up({ caption: v })} />
    </>
    );
};

const CategoriesEditor: React.FC<{ s: CategoriesSection; up: Upd<CategoriesSection> }> = ({ s, up }) => {
    const t = useT();
    return (
    <>
        <TitleFields s={s} up={up} titlePlaceholder={t('Il menù', 'The menu')} />
        <ToggleInput label={t('Pulsante "Apri il menù completo"', '"Open the full menu" button')} checked={s.showButton} onChange={v => up({ showButton: v })} />
    </>
    );
};

// ─── Editor principale ────────────────────────────────────────────────────────

const sectionSummary = (s: LandingSection): string => {
    const any: any = s;
    const t = (any.title || any.text || '').trim();
    return t ? (t.length > 40 ? t.slice(0, 40) + '…' : t) : '';
};

const LandingEditor: React.FC<Props> = ({ draftTheme, updateThemeValue, updateLanding }) => {
    const t = useT();
    const { checkVariable } = useLoginContext();
    const aiEnabled = useAiEnabled(checkVariable(IS_ADMIN));
    const d: any = draftTheme;
    const parsed = useMemo(() => parseLandingConfig(d.landingConfig), [d.landingConfig]);
    const config = useMemo(() => parsed ?? buildInitialConfig(draftTheme),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [parsed, d.heroImageUrl, d.features, d.sectionWhyTitle, d.sectionMenuTitle, d.sectionBookingTitle, d.showTicker, d.showWhyUs]);
    const active = !!parsed;
    const [openId, setOpenId] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [dragIdx, setDragIdx] = useState<number | null>(null);
    const bookingOn = d.showBooking ?? true;

    const setGlobal = <K extends keyof LandingGlobal>(k: K, v: LandingGlobal[K]) =>
        updateLanding(cfg => ({ ...cfg, global: { ...cfg.global, [k]: v } }));

    const patchSection = (id: string, patch: Patch<any>) => updateLanding(cfg => ({
        ...cfg,
        sections: cfg.sections.map(s => (s.id === id ? { ...s, ...(typeof patch === 'function' ? patch(s) : patch) } as LandingSection : s)),
    }));

    const move = (from: number, to: number) => updateLanding(cfg => {
        if (to < 0 || to >= cfg.sections.length || from === to) return cfg;
        const next = [...cfg.sections];
        const [x] = next.splice(from, 1);
        next.splice(to, 0, x);
        return { ...cfg, sections: next };
    });

    const remove = (s: LandingSection) => {
        if (!window.confirm(t(`Eliminare la sezione "${SECTION_META[s.type].label}"? Potrai annullare solo non salvando.`, `Delete the "${SECTION_META_EN[s.type].label}" section? You can only undo it by not saving.`))) return;
        updateLanding(cfg => ({ ...cfg, sections: cfg.sections.filter(x => x.id !== s.id) }));
    };

    const add = (type: (typeof SECTION_ORDER)[number]) => {
        const sec = newSection(type);
        updateLanding(cfg => {
            if (cfg.sections.length >= LIMITS.sections) return cfg;
            // L'avviso va in cima; le altre sezioni in fondo
            return { ...cfg, sections: type === 'announcement' ? [sec, ...cfg.sections] : [...cfg.sections, sec] };
        });
        setOpenId(sec.id);
        setAdding(false);
    };

    const applyColors = (c: typeof COLOR_PRESETS[number]) => {
        updateThemeValue('backgroundGradient', [c.bg]);
        updateThemeValue('cardBackground', c.card);
        updateThemeValue('primary', c.primary);
        updateThemeValue('textOnPrimary', c.onPrimary);
        updateThemeValue('secondaryColor', c.secondary);
        updateThemeValue('secondaryTextColor', c.onSecondary);
        updateThemeValue('textTitle', c.title);
        updateThemeValue('textBody', c.body);
        updateThemeValue('heroBgColor', c.hero);
    };

    const size = useMemo(() => configByteSize(config), [config]);
    const g = config.global;

    const renderEditor = (s: LandingSection) => {
        const up = (patch: Patch<any>) => patchSection(s.id, patch);
        switch (s.type) {
            case 'hero': return <HeroEditor s={s} up={up} draft={draftTheme} />;
            case 'about': return <AboutEditor s={s} up={up} />;
            case 'gallery': return <GalleryEditor s={s} up={up} />;
            case 'offer': return <OfferEditor s={s} up={up} draft={draftTheme} />;
            case 'features': return <FeaturesEditor s={s} up={up} primary={draftTheme.primary} />;
            case 'highlights': return <HighlightsEditor s={s} up={up} />;
            case 'testimonials': return <TestimonialsEditor s={s} up={up} />;
            case 'hours': return <HoursEditor s={s} up={up} />;
            case 'location': return <LocationEditor s={s} up={up} draft={draftTheme} setStyle={updateThemeValue} />;
            case 'reservations': return <ReservationsEditor s={s} up={up} bookingOn={bookingOn} />;
            case 'contact': return <ContactEditor s={s} up={up} draft={draftTheme} setStyle={updateThemeValue} />;
            case 'announcement': return <AnnouncementEditor s={s} up={up} />;
            case 'text': return <TextEditor s={s} up={up} />;
            case 'video': return <VideoEditor s={s} up={up} />;
            case 'categories': return <CategoriesEditor s={s} up={up} />;
            case 'ticker': return <p className="text-xs text-gray-500">{t('Mostra i nomi delle categorie del menu (animata nei template che lo prevedono). Nessuna impostazione.', 'Shows the menu category names (animated in templates that support it). No settings.')}</p>;
        }
    };

    return (
        <EditorEnvContext.Provider value={{ aiEnabled, venueName: draftTheme.restaurantName || '' }}>
            <div className="space-y-4">
                {active ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-3">
                        <span>{t('Il sito vetrina usa le sezioni qui sotto.', 'The showcase website uses the sections below.')}</span>
                        <button type="button" onClick={() => {
                            if (window.confirm(t('Tornare al sito classico? Le sezioni verranno eliminate al salvataggio (foto e testi del tab Contenuti restano).', 'Go back to the classic site? The sections will be deleted when you save (photos and texts in the Content tab stay).'))) updateThemeValue('landingConfig', null);
                        }} className="font-semibold underline underline-offset-2">{t('Torna al sito classico', 'Back to the classic site')}</button>
                    </div>
                ) : (
                    <div className="text-xs bg-sky-50 border border-sky-200 text-sky-900 rounded-lg p-3 space-y-2">
                        <p>{t("Il sito pubblico usa ancora il layout classico. Qui sotto trovi le stesse sezioni pronte da personalizzare: appena ne modifichi una, l'anteprima passa al nuovo sito a sezioni.", 'The public site still uses the classic layout. Below are the same sections ready to customise: as soon as you edit one, the preview switches to the new section-based site.')}</p>
                        <button type="button" onClick={() => updateLanding(cfg => cfg)} className="font-semibold underline underline-offset-2">{t('Attiva il sito a sezioni', 'Turn on the section-based site')}</button>
                    </div>
                )}

                {g.site && (
                    <div className="text-xs bg-amber-50 border border-amber-200 text-amber-950 rounded-lg p-3 space-y-2">
                        <p>{t(`Il sito usa lo stile ${sitoInfo(g.site)?.nome}: scrivi qui testi, foto, orari e recensioni, all'impaginazione pensa lui. Ordine, sfondi e disposizione delle sezioni in questo stile non cambiano niente.`, `The site uses the ${sitoInfo(g.site)?.nome} style: add texts, photos, hours and reviews here, the style takes care of the layout. Section order, backgrounds and arrangement have no effect in this style.`)}</p>
                        <button type="button" onClick={() => setGlobal('site', '')} className="font-semibold underline underline-offset-2">{t('Passa al sito a sezioni libere', 'Switch to the free sections site')}</button>
                    </div>
                )}

                {/* ── Impostazioni globali ── */}
                <Panel title={t('Impostazioni generali', 'General settings')} defaultOpen={false}>
                    <ToggleInput label={t('Prenotazioni online attive', 'Online reservations on')} checked={bookingOn} onChange={v => updateThemeValue('showBooking', v)} description={t('Mostra la sezione Prenotazioni e i pulsanti "Prenota"', 'Shows the Reservations section and the "Book" buttons')} />
                    <div>
                        <p className="label-style text-sm">{t('Palette rapide', 'Quick palettes')}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1">
                            {COLOR_PRESETS.map(c => (
                                <button key={c.label} type="button" onClick={() => applyColors(c)} className="flex items-center gap-2 p-2 rounded-lg border bg-white hover:border-gray-400 text-left" title={t(`Applica "${c.label}"`, `Apply "${c.en}"`)}>
                                    <span className="flex -space-x-1 shrink-0" aria-hidden="true">
                                        {[c.bg, c.primary, c.secondary].map((x, i) => <span key={i} className="w-5 h-5 rounded-full border border-black/10" style={{ background: x }} />)}
                                    </span>
                                    <span className="text-[11px] font-semibold text-gray-700 leading-tight">{t(c.label, c.en)}</span>
                                </button>
                            ))}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">{t('I colori su misura si scelgono nel tab Colori.', 'Custom colours are chosen in the Colours tab.')}</p>
                    </div>
                    <SelectField label={t('Abbinamento font', 'Font pairing')} value={g.fontPairing} onChange={v => setGlobal('fontPairing', v)} options={[
                        ['template', t('Come da template (o font del tab Colori)', 'As in template (or Colours tab fonts)')], ...FONT_PAIRINGS.map(f => [f.key, f.label] as [string, string]),
                    ]} />
                    <Segmented label={t('Animazioni', 'Animations')} value={g.animation} onChange={v => setGlobal('animation', v)} options={[['off', t('Spente', 'Off')], ['subtle', t('Delicate', 'Subtle')], ['lively', t('Vivaci', 'Lively')]]} />
                    <Segmented label={t('Forma dei pulsanti', 'Button shape')} value={g.buttonShape} onChange={v => setGlobal('buttonShape', v)} options={[['template', t('Template', 'Template')], ['square', t('Squadrati', 'Square')], ['rounded', t('Arrotondati', 'Rounded')], ['pill', t('Pillola', 'Pill')]]} />
                    <Segmented label={t('Stile delle schede', 'Card style')} value={g.cardStyle} onChange={v => setGlobal('cardStyle', v)} options={[['template', t('Template', 'Template')], ['flat', t('Piatte', 'Flat')], ['bordered', t('Con bordo', 'Bordered')], ['shadow', t('Con ombra', 'With shadow')]]} />
                    <Segmented label={t('Separatori tra le sezioni', 'Section dividers')} value={g.dividers} onChange={v => setGlobal('dividers', v)} options={[['template', t('Template', 'Template')], ['none', t('Nessuno', 'None')], ['line', t('Linea', 'Line')], ['wave', t('Onda', 'Wave')]]} />
                    <ToggleInput label={t('Pulsante "Torna su"', '"Back to top" button')} checked={g.backToTop} onChange={v => setGlobal('backToTop', v)} />
                    <ToggleInput label={t('Barra azioni sul telefono', 'Action bar on phones')} checked={g.actionBar} onChange={v => setGlobal('actionBar', v)} description={t('Fissa in basso: Chiama · WhatsApp · Indicazioni · Menù (solo le voci che avete compilato)', 'Pinned at the bottom: Call · WhatsApp · Directions · Menu (only the items you filled in)')} />
                    <ToggleInput label={t('Allergeni da confermare', 'Allergens to be confirmed')} checked={g.allergensPending} onChange={v => setGlobal('allergensPending', v)} description={t('Nel menù sparisce il filtro e si legge "chiedi al personale". Spegnilo quando hai inserito gli allergeni di tutti i piatti', 'The menu hides the filter and says "ask our staff". Turn it off once every dish has its allergens')} />
                    <ToggleInput label={t('Barra avvisi anche nel menù', 'Notice bar in the menu too')} checked={g.noticeInMenu} onChange={v => setGlobal('noticeInMenu', v)} />
                    <SelectField label={t('Fuso orario del locale', 'Venue time zone')} value={g.timeZone} onChange={v => setGlobal('timeZone', v)} options={Array.from(new Set(['Europe/Rome', 'Atlantic/Canary', 'Europe/Madrid', 'Europe/London', g.timeZone])).map(z => [z, z.replace('_', ' ')] as [string, string])} />
                    {config.translations && <p className="text-[11px] text-amber-800">{t('Questo sito ha i testi anche in altre lingue, preparati da DineUp: se cambi un testo qui, cambia solo in italiano.', 'This site also has texts in other languages, prepared by DineUp: editing a text here only changes the Italian one.')}</p>}
                    <p className="text-[11px] text-gray-400">{t('Chi ha attivato "riduci movimento" sul telefono vede la pagina senza animazioni.', 'Visitors with "reduce motion" turned on see the page without animations.')}</p>
                </Panel>

                {/* ── Sezioni ── */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('Sezioni', 'Sections')} ({config.sections.length}/{LIMITS.sections})</p>
                        <span className={`text-[11px] ${size > LANDING_MAX_BYTES * 0.9 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>
                            {Math.ceil(size / 1024)} / {LANDING_MAX_BYTES / 1024} KB
                        </span>
                    </div>
                    <ul className="space-y-2">
                        {config.sections.map((s, i) => {
                            const open = openId === s.id;
                            const summary = sectionSummary(s);
                            return (
                                <li
                                    key={s.id}
                                    className={`border rounded-xl bg-white transition-shadow ${dragIdx === i ? 'opacity-50' : ''} ${!s.enabled ? 'bg-slate-50' : ''}`}
                                    onDragOver={e => { if (dragIdx !== null) e.preventDefault(); }}
                                    onDrop={e => { e.preventDefault(); if (dragIdx !== null) move(dragIdx, i); setDragIdx(null); }}
                                >
                                    <div className="flex items-center gap-1 px-2 py-2">
                                        <span
                                            draggable
                                            onDragStart={e => { setDragIdx(i); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.id); }}
                                            onDragEnd={() => setDragIdx(null)}
                                            className="hidden sm:inline-flex p-1.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing"
                                            title={t('Trascina per spostare', 'Drag to move')}
                                            aria-hidden="true"
                                        >
                                            <GripVertical className="w-4 h-4" />
                                        </span>
                                        <button type="button" onClick={() => setOpenId(open ? null : s.id)} aria-expanded={open} className="flex-1 min-w-0 text-left px-1 py-1">
                                            <span className={`block text-sm font-semibold truncate ${s.enabled ? 'text-gray-800' : 'text-gray-400 line-through'}`}>{t(SECTION_META[s.type].label, SECTION_META_EN[s.type].label)}</span>
                                            {summary && <span className="block text-[11px] text-gray-400 truncate">{summary}</span>}
                                        </button>
                                        <button type="button" onClick={() => patchSection(s.id, { enabled: !s.enabled })} className="p-1.5 text-gray-400 hover:text-gray-700" aria-label={s.enabled ? t('Nascondi sezione', 'Hide section') : t('Mostra sezione', 'Show section')} title={s.enabled ? t('Nascondi', 'Hide') : t('Mostra', 'Show')}>
                                            {s.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                        </button>
                                        <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30" aria-label={t('Sposta su', 'Move up')}><ArrowUp className="w-4 h-4" /></button>
                                        <button type="button" onClick={() => move(i, i + 1)} disabled={i === config.sections.length - 1} className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30" aria-label={t('Sposta giù', 'Move down')}><ArrowDown className="w-4 h-4" /></button>
                                        <button
                                            type="button"
                                            onClick={() => updateLanding(cfg => cfg.sections.length >= LIMITS.sections ? cfg : ({ ...cfg, sections: [...cfg.sections.slice(0, i + 1), duplicateSection(s), ...cfg.sections.slice(i + 1)] }))}
                                            disabled={config.sections.length >= LIMITS.sections || !!SECTION_META[s.type].single}
                                            className="hidden sm:inline-flex p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30"
                                            aria-label={t('Duplica sezione', 'Duplicate section')} title={t('Duplica', 'Duplicate')}
                                        >
                                            <Copy className="w-4 h-4" />
                                        </button>
                                        <button type="button" onClick={() => remove(s)} className="p-1.5 text-gray-400 hover:text-red-600" aria-label={t('Elimina sezione', 'Delete section')} title={t('Elimina', 'Delete')}><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                    {open && (
                                        <div className="px-3 sm:px-4 pb-4 pt-1 space-y-4 border-t">
                                            <div className="pt-3 space-y-4">{renderEditor(s)}</div>
                                            {s.type !== 'ticker' && s.type !== 'announcement' && (
                                                <StyleEditor st={s.style} noBg={(s.type === 'hero' && (s.variant === 'image' || s.variant === 'slideshow' || s.variant === 'template')) || (s.type === 'offer' && s.layout === 'stage' && !!s.image)} onChange={st => patchSection(s.id, { style: st })} />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => updateLanding(cfg => cfg.sections.length >= LIMITS.sections ? cfg : ({ ...cfg, sections: [...cfg.sections.slice(0, i + 1), duplicateSection(s), ...cfg.sections.slice(i + 1)] }))}
                                                disabled={config.sections.length >= LIMITS.sections || !!SECTION_META[s.type].single}
                                                className="sm:hidden text-xs font-semibold text-gray-600 underline underline-offset-2 disabled:opacity-40"
                                            >
                                                {t('Duplica sezione', 'Duplicate section')}
                                            </button>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>

                    {adding ? (
                        <div className="mt-3 border rounded-xl bg-white p-3">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-semibold text-gray-800">{t('Aggiungi una sezione', 'Add a section')}</p>
                                <button type="button" onClick={() => setAdding(false)} className="p-1 text-gray-400 hover:text-gray-700" aria-label={t('Chiudi', 'Close')}><X className="w-4 h-4" /></button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {SECTION_ORDER.map(type => {
                                    const disabled = !!SECTION_META[type].single && config.sections.some(s => s.type === type);
                                    return (
                                        <button key={type} type="button" disabled={disabled} onClick={() => add(type)} className="text-left p-2.5 rounded-lg border hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed">
                                            <span className="block text-sm font-semibold text-gray-800">{t(SECTION_META[type].label, SECTION_META_EN[type].label)}</span>
                                            <span className="block text-[11px] text-gray-500 leading-snug">{t(SECTION_META[type].description, SECTION_META_EN[type].description)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <button type="button" onClick={() => setAdding(true)} disabled={config.sections.length >= LIMITS.sections} className="btn-secondary text-sm w-full justify-center flex items-center gap-2 mt-3 disabled:opacity-50">
                            <Plus className="w-4 h-4" /> {t('Aggiungi sezione', 'Add section')}
                        </button>
                    )}
                </div>
            </div>
        </EditorEnvContext.Provider>
    );
};

export default LandingEditor;
