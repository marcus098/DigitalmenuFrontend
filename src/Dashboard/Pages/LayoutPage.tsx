import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Save, Paintbrush, FileText, Settings, Eye, Pencil, Image, Trash2, Layout, Smartphone, Monitor, RefreshCw, ExternalLink, Layers } from 'lucide-react';
import { useParams, useSearchParams } from 'react-router';
import { useData } from '../../Context/DataContext';
import { FeatureCard, StyleDto, UpdateStyle } from "../../types";
import { useNotification } from "../../Context/NotificationContext";
import CustomLoading from "../../Components/CustomLoading";
import { FEATURE_ICONS } from "../../Utilities/featureIcons";
import { AVAILABLE_FONTS } from "../../Utilities/fonts";
import TemplateLibrary from "../../Components/Dashboard/TemplateLibrary";
import LookCustomizer from "../../Components/Dashboard/LookCustomizer";
import SitePasswordControl from "../../Components/SitePasswordControl";
import { clearSitePasswordApi, getSitePasswordApi, setSitePasswordApi } from "../../Utilities/api";
import LandingEditor, { LandingUpdater } from "../../Components/Dashboard/landing/LandingEditor";
import { ColorInput, ToggleInput } from "../../Components/Dashboard/landing/EditorFields";
import {
    buildInitialConfig, cleanConfigForSave, configByteSize, LANDING_MAX_BYTES, parseLandingConfig,
} from "../../Client/landing/landingConfig";
import { TEMPLATE_BY_KEY } from "../../Client/menuTemplates";
import { applicaSito, vesteTemplate } from "../../Client/siti/applica";
import { isSito } from "../../Client/siti/elenco";
import { useT } from "../../uiLang";

// ─── Constants ────────────────────────────────────────────────────────────────

const DEFAULT_FEATURES: FeatureCard[] = [
    { icon: 'beef',       title: 'Ingredienti Freschi', sub: 'Selezionati ogni giorno' },
    { icon: 'chef-hat',   title: 'Ricette Originali',   sub: 'Chef di esperienza' },
    { icon: 'zap',        title: 'Veloce & Buono',      sub: 'Pronto in pochissimo' },
    { icon: 'smartphone', title: 'Ordina dal Tavolo',   sub: 'Scansiona il QR' },
];

// ─── Reusable sub-components ──────────────────────────────────────────────────

const ImageUploader: React.FC<{ label: string; imageUrl: string | null; onImageChange: (f: File) => void; onImageRemove?: () => void }> = ({ label, imageUrl, onImageChange, onImageRemove }) => {
    const t = useT();
    const uid = `file-upload-${label.replace(/\s+/g, '-')}`;
    return (
        <div>
            <label className="label-style">{label}</label>
            <div className="relative mt-1 w-full aspect-video bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 group">
                <div onClick={() => document.getElementById(uid)?.click()} className="w-full h-full cursor-pointer flex items-center justify-center">
                    <input type="file" id={uid} accept="image/*" onChange={e => e.target.files?.[0] && onImageChange(e.target.files[0])} className="hidden" />
                    {imageUrl ? (
                        <img src={imageUrl} alt={t('Anteprima', 'Preview')} className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-gray-500">
                            <Image className="w-10 h-10 mx-auto text-gray-400" />
                            <p className="mt-1 text-xs font-semibold">{t('Carica Immagine', 'Upload image')}</p>
                        </div>
                    )}
                </div>
                {imageUrl && onImageRemove && (
                    <button onClick={e => { e.stopPropagation(); onImageRemove(); }} className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-red-600 transition-all z-10">
                        <Trash2 className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

const MockHeader: React.FC<{ theme: StyleDto }> = ({ theme }) => (
    <div style={{ backgroundColor: theme.primary, backgroundSize: 'cover', backgroundPosition: 'center' }} className="p-8 text-center shadow-lg">
        {theme.logoUrl ? (
            <img src={(process.env.REACT_APP_BUCKET_URL || '') + theme.logoUrl} alt="Logo" className="w-20 h-20 rounded-full mx-auto border-4 border-white/80 shadow-md object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        ) : (
            <div className="w-20 h-20 rounded-full mx-auto border-4 border-white/80 shadow-md bg-white/20 flex items-center justify-center text-2xl font-black text-white">
                {theme.restaurantName?.charAt(0).toUpperCase() || 'R'}
            </div>
        )}
        <h1 style={{ color: theme.textOnPrimary }} className="text-3xl font-bold mt-3">{theme.restaurantName}</h1>
        {(theme as any).description && <p className="text-white/70 text-sm mt-1">{(theme as any).description}</p>}
    </div>
);

const MockCategoryCard: React.FC<{ theme: StyleDto; name: string }> = ({ theme, name }) => {
    const cardStyles = { soft: 'rounded-xl', rounded: 'rounded-full', sharp: 'rounded-none' };
    return (
        <div style={{ backgroundColor: theme.cardBackground }} className={`w-full aspect-square ${cardStyles[theme.cardStyle]} shadow-md flex flex-col items-center justify-center`}>
            {theme.showImages && <div className="w-12 h-12 bg-gray-200 rounded-md mb-2" />}
            <p style={{ color: theme.textTitle }} className="font-semibold text-sm text-center px-2">{name}</p>
        </div>
    );
};

// ─── ControlPanel ─────────────────────────────────────────────────────────────

type ActiveTab = 'sections' | 'colors' | 'content' | 'layout' | 'template';

// @ts-ignore
const ControlPanel: React.FC<{
    activeTab: ActiveTab;
    setActiveTab: (t: ActiveTab) => void;
    draftTheme: StyleDto;
    updateThemeValue: (k: keyof StyleDto | string, v: any) => void;
    handleBgColorChange: (i: number, v: string) => void;
    removeBgColor: (i: number) => void;
    addBgColor: () => void;
    handleLogoSelect: (f: File) => void;
    handleHeroSelect: (f: File) => void;
    removeLogo: () => void;
    removeHero: () => void;
    updateFeature: (i: number, k: keyof FeatureCard, v: string) => void;
    updateLanding: LandingUpdater;
}> = ({
    activeTab, setActiveTab, draftTheme, updateThemeValue,
    handleBgColorChange, removeBgColor, addBgColor,
    handleLogoSelect, handleHeroSelect, removeLogo, removeHero,
    updateFeature, updateLanding,
}) => {
    const t = useT();
    const features: FeatureCard[] = draftTheme.features?.length ? draftTheme.features : DEFAULT_FEATURES;

    const logoPreview = draftTheme.logoUrl
        ? (draftTheme.logoUrl.startsWith('blob:') ? draftTheme.logoUrl : (process.env.REACT_APP_BUCKET_URL || '') + draftTheme.logoUrl)
        : null;
    const heroPreview = draftTheme.heroImageUrl
        ? (draftTheme.heroImageUrl.startsWith('blob:') ? draftTheme.heroImageUrl : (process.env.REACT_APP_BUCKET_URL || '') + draftTheme.heroImageUrl)
        : null;

    const tabs: { key: ActiveTab; label: string; icon: React.FC<any> }[] = [
        { key: 'sections', label: t('Sezioni', 'Sections'),   icon: Layers },
        { key: 'colors',   label: t('Colori', 'Colours'),    icon: Paintbrush },
        { key: 'content',  label: t('Contenuti', 'Content'), icon: FileText },
        { key: 'layout',   label: 'Layout',    icon: Settings },
        { key: 'template', label: 'Template',  icon: Layout },
    ];

    return (
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg overflow-y-auto h-full">

            {/* Tabs */}
            <div className="flex border-b mb-5 gap-0 overflow-x-auto">
                {tabs.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`flex items-center gap-1 px-3 py-2.5 font-semibold text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                            activeTab === key ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                        }`}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </button>
                ))}
            </div>

            {/* ── Sezioni del sito vetrina ── */}
            {activeTab === 'sections' && (
                <LandingEditor draftTheme={draftTheme} updateThemeValue={updateThemeValue} updateLanding={updateLanding} />
            )}

            {/* ── Colors ── */}
            {activeTab === 'colors' && (
                <div className="space-y-4">
                    <div>
                        <label className="label-style">{t('Colori Sfondo (Gradiente)', 'Background colours (gradient)')}</label>
                        <div className="space-y-2 mt-1 p-3 bg-slate-50 rounded-lg border">
                            {draftTheme.backgroundGradient.map((color, i) => (
                                <ColorInput key={i} label={t(`Colore ${i + 1}`, `Colour ${i + 1}`)} value={color}
                                    onChange={v => handleBgColorChange(i, v)}
                                    onRemove={() => removeBgColor(i)} />
                            ))}
                            {draftTheme.backgroundGradient.length < 3 && (
                                <button onClick={addBgColor} className="btn-secondary text-sm w-full justify-center items-center">{t('Aggiungi Colore', 'Add colour')}</button>
                            )}
                        </div>
                    </div>
                    <hr />
                    <ColorInput label={t('Colore Primario (CTA principali)', 'Primary colour (main CTAs)')} value={draftTheme.primary} onChange={v => updateThemeValue('primary', v)} />
                    <ColorInput label={t('Testo su Primario', 'Text on primary')} value={draftTheme.textOnPrimary} onChange={v => updateThemeValue('textOnPrimary', v)} />
                    <ColorInput label={t('Colore Secondario (bottoni Prenota / Asporto)', 'Secondary colour (Book / Takeaway buttons)')} value={(draftTheme as any).secondaryColor || '#0e0e0e'} onChange={v => updateThemeValue('secondaryColor', v)} />
                    <ColorInput label={t('Testo su Secondario', 'Text on secondary')} value={(draftTheme as any).secondaryTextColor || '#ffffff'} onChange={v => updateThemeValue('secondaryTextColor', v)} />
                    <ColorInput label={t('Sfondo Card', 'Card background')} value={draftTheme.cardBackground} onChange={v => updateThemeValue('cardBackground', v)} />
                    <ColorInput label={t('Testo Titoli', 'Heading text')} value={draftTheme.textTitle} onChange={v => updateThemeValue('textTitle', v)} />
                    <ColorInput label={t('Testo Corpo', 'Body text')} value={draftTheme.textBody} onChange={v => updateThemeValue('textBody', v)} />
                    <hr />
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('Tipografia', 'Typography')}</p>
                    <div>
                        <label className="label-style text-sm">Font</label>
                        <select
                            value={draftTheme.font || 'template'}
                            onChange={e => updateThemeValue('font', e.target.value)}
                            className="input-style mt-1"
                            style={{ fontFamily: AVAILABLE_FONTS.find(f => f.key === (draftTheme.font || 'system'))?.family }}
                        >
                            <option value="template">{t('Abbinamento del template (consigliato)', 'Template pairing (recommended)')}</option>
                            {AVAILABLE_FONTS.filter(f => !f.legacy || f.key === draftTheme.font).map(f => (
                                <option key={f.key} value={f.key} style={{ fontFamily: f.family }}>
                                    {f.name}
                                </option>
                            ))}
                        </select>
                        <p className="text-[11px] text-gray-400 mt-1">
                            {t('Ogni template ha già titoli e testo abbinati. Scegli un font solo se vuoi sostituirli entrambi.', 'Each template already pairs heading and body fonts. Pick a font only if you want to replace both.')}
                        </p>
                    </div>
                    <hr />
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('Hero (intestazione)', 'Hero (header)')}</p>
                    <ColorInput
                        label={t('Colore Hero', 'Hero colour')}
                        value={(draftTheme as any).heroBgColor || '#0e0e0e'}
                        onChange={v => updateThemeValue('heroBgColor', v)}
                    />
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <label className="label-style text-sm">
                                {t('Opacità colore sopra immagine', 'Colour opacity over image')}
                            </label>
                            <span className="text-xs font-mono text-gray-500">
                                {Math.round(((draftTheme as any).heroOverlayOpacity ?? 0.6) * 100)}%
                            </span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={100}
                            step={1}
                            value={Math.round(((draftTheme as any).heroOverlayOpacity ?? 0.6) * 100)}
                            onChange={e => updateThemeValue('heroOverlayOpacity', parseInt(e.target.value, 10) / 100)}
                            className="w-full accent-primary"
                            style={{ accentColor: draftTheme.primary }}
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            {t("0% = foto pulita · 100% = colore pieno (foto nascosta). Se non c'è immagine, l'hero usa il colore pieno.", '0% = clean photo · 100% = solid colour (photo hidden). With no image, the hero uses the solid colour.')}
                        </p>
                    </div>
                </div>
            )}

            {/* ── Content ── */}
            {activeTab === 'content' && (
                <div className="space-y-4">
                    <ImageUploader label={t('Logo Ristorante', 'Restaurant logo')} imageUrl={logoPreview} onImageChange={handleLogoSelect} onImageRemove={removeLogo} />
                    <ImageUploader label={t('Immagine Hero (Sito Vetrina)', 'Hero image (website)')} imageUrl={heroPreview} onImageChange={handleHeroSelect} onImageRemove={removeHero} />
                    {parseLandingConfig((draftTheme as any).landingConfig) && (
                        <p className="text-[11px] text-gray-500 -mt-2">{t("Con il sito a sezioni le foto dell'intestazione si scelgono nel tab Sezioni → Intestazione.", 'With the section-based site, header photos are chosen in the Sections → Header tab.')}</p>
                    )}
                    <hr />
                    <div>
                        <label className="label-style">{t('Nome Ristorante', 'Restaurant name')}</label>
                        <input type="text" value={draftTheme.restaurantName} onChange={e => updateThemeValue('restaurantName', e.target.value)} className="input-style mt-1" />
                    </div>
                    <div>
                        <label className="label-style">{t('Tagline / Descrizione Breve', 'Tagline / short description')}</label>
                        <input type="text" value={(draftTheme as any).description || ''} onChange={e => updateThemeValue('description', e.target.value)} className="input-style mt-1" placeholder={t('es. Il gusto che ti stravolge', 'e.g. Taste that turns your world upside down')} />
                    </div>
                    <div>
                        <label className="label-style">{t('Indirizzo', 'Address')}</label>
                        <input type="text" value={draftTheme.address} onChange={e => updateThemeValue('address', e.target.value)} className="input-style mt-1" />
                    </div>
                    <div>
                        <label className="label-style">{t('Orari di Apertura', 'Opening hours')}</label>
                        <input type="text" value={(draftTheme as any).openingHours || ''} onChange={e => updateThemeValue('openingHours', e.target.value)} className="input-style mt-1" placeholder={t('es. Tutti i giorni 18:00 – 23:00', 'e.g. Every day 18:00 – 23:00')} />
                    </div>
                    <div>
                        <label className="label-style">{t('Telefono', 'Phone')}</label>
                        <input type="text" value={draftTheme.phone} onChange={e => updateThemeValue('phone', e.target.value)} className="input-style mt-1" />
                    </div>
                    <div>
                        <label className="label-style">{t('WhatsApp (numero con prefisso)', 'WhatsApp (number with country code)')}</label>
                        <input type="text" value={(draftTheme as any).whatsapp || ''} onChange={e => updateThemeValue('whatsapp', e.target.value)} className="input-style mt-1" placeholder={t('es. +39 333 123 4567', 'e.g. +39 333 123 4567')} />
                    </div>
                    <hr />
                    <div>
                        <label className="label-style">{t('Link Instagram', 'Instagram link')}</label>
                        <input type="text" value={draftTheme.instagramUrl} onChange={e => updateThemeValue('instagramUrl', e.target.value)} className="input-style mt-1" />
                    </div>
                    <div>
                        <label className="label-style">{t('Link Facebook', 'Facebook link')}</label>
                        <input type="text" value={draftTheme.facebookUrl} onChange={e => updateThemeValue('facebookUrl', e.target.value)} className="input-style mt-1" />
                    </div>
                    <div>
                        <label className="label-style">{t('Link TikTok', 'TikTok link')}</label>
                        <input type="text" value={(draftTheme as any).tiktokUrl || ''} onChange={e => updateThemeValue('tiktokUrl', e.target.value)} className="input-style mt-1" />
                    </div>
                    <hr />
                    <div>
                        <label className="label-style">{t('Ragione sociale', 'Company name')}</label>
                        <input type="text" maxLength={150} value={draftTheme.legalName || ''} onChange={e => updateThemeValue('legalName', e.target.value)} className="input-style mt-1" placeholder={t('es. Sottosopra S.r.l.', 'e.g. Sottosopra S.r.l.')} />
                    </div>
                    <div>
                        <label className="label-style">{t('Partita IVA', 'VAT number')}</label>
                        <input type="text" maxLength={32} value={draftTheme.vatNumber || ''} onChange={e => updateThemeValue('vatNumber', e.target.value)} className="input-style mt-1" placeholder={t('es. 01234567890', 'e.g. 01234567890')} />
                        <p className="text-xs text-gray-400 mt-1">{t('Compaiono nel piede del sito vetrina. Lasciali vuoti per non mostrarli.', 'Shown in the website footer. Leave them empty to hide them.')}</p>
                    </div>
                    <hr />
                    {/* Feature cards editor */}
                    <div>
                        <label className="label-style">{t('Sezione "Perché Noi" — 4 card', '"Why us" section — 4 cards')}</label>
                        <p className="text-xs text-gray-400 mt-0.5 mb-3">{t('Personalizza le 4 card che appaiono nella sezione highlights della landing page.', 'Customise the 4 cards shown in the highlights section of the landing page.')}</p>
                        <div className="space-y-3">
                            {features.map((f, i) => (
                                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Card {i + 1}</p>
                                    <div>
                                        <label className="label-style text-xs">{t('Icona', 'Icon')}</label>
                                        <div className="grid grid-cols-8 gap-1 mt-1 p-2 bg-white border border-gray-200 rounded-lg max-h-44 overflow-y-auto">
                                            {FEATURE_ICONS.map(({ key, label, Cmp }) => {
                                                const selected = f.icon === key;
                                                return (
                                                    <button
                                                        type="button"
                                                        key={key}
                                                        onClick={() => updateFeature(i, 'icon', key)}
                                                        title={label}
                                                        className={`aspect-square flex items-center justify-center rounded-md transition-colors ${
                                                            selected ? 'text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
                                                        }`}
                                                        style={selected ? { backgroundColor: draftTheme.primary } : undefined}
                                                    >
                                                        <Cmp className="w-5 h-5" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {!FEATURE_ICONS.some(ic => ic.key === f.icon) && f.icon && (
                                            <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                                                <span>⚠</span>
                                                {t(`Icona attuale "${f.icon}" non è in catalogo (verrà mostrata come testo). Scegli una delle icone qui sopra.`, `Current icon "${f.icon}" is not in the catalogue (it will be shown as text). Pick one of the icons above.`)}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="label-style text-xs">{t('Titolo', 'Title')}</label>
                                        <input type="text" value={f.title} onChange={e => updateFeature(i, 'title', e.target.value)} className="input-style mt-0.5" />
                                    </div>
                                    <div>
                                        <label className="label-style text-xs">{t('Sottotitolo', 'Subtitle')}</label>
                                        <input type="text" value={f.sub} onChange={e => updateFeature(i, 'sub', e.target.value)} className="input-style mt-0.5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Layout ── */}
            {activeTab === 'layout' && (
                <div className="space-y-4">
                    <ToggleInput label={t('Mostra Immagini nelle Card', 'Show images in cards')} checked={draftTheme.showImages} onChange={v => updateThemeValue('showImages', v)} />
                    <hr />
                    <LookCustomizer draftTheme={draftTheme} updateThemeValue={updateThemeValue} />
                    <hr />
                    {parseLandingConfig((draftTheme as any).landingConfig) && (
                        <p className="text-xs bg-sky-50 border border-sky-200 text-sky-900 rounded-lg p-2">
                            {t('Il sito usa le sezioni: visibilità e titoli qui sotto valgono solo per il sito classico. Modificali dal tab Sezioni.', 'The site uses sections: the visibility and titles below only apply to the classic site. Edit them from the Sections tab.')}
                        </p>
                    )}
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('Sezioni visibili', 'Visible sections')}</p>
                    <ToggleInput label={t('Sezione "Perché noi"', '"Why us" section')} checked={(draftTheme as any).showWhyUs ?? true} onChange={v => updateThemeValue('showWhyUs', v)} description={t('I 4 box highlights sotto la hero', 'The 4 highlight boxes below the hero')} />
                    <ToggleInput label={t('Ticker colorato', 'Coloured ticker')} checked={(draftTheme as any).showTicker ?? true} onChange={v => updateThemeValue('showTicker', v)} description={t('La barra animata con le categorie', 'The animated bar with the categories')} />
                    <ToggleInput label={t('Sezione Prenotazioni', 'Reservations section')} checked={(draftTheme as any).showBooking ?? true} onChange={v => updateThemeValue('showBooking', v)} description={t('Form per prenotare il tavolo', 'Form to book a table')} />
                    <hr />
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('Titoli sezioni', 'Section titles')}</p>
                    <div>
                        <label className="label-style">{t('Titolo sezione Menu', 'Menu section title')}</label>
                        <input type="text" value={(draftTheme as any).sectionMenuTitle || ''} onChange={e => updateThemeValue('sectionMenuTitle', e.target.value)} className="input-style mt-1" placeholder="Il Nostro Menu" />
                    </div>
                    <div>
                        <label className="label-style">{t('Titolo sezione "Perché noi"', '"Why us" section title')}</label>
                        <input type="text" value={(draftTheme as any).sectionWhyTitle || ''} onChange={e => updateThemeValue('sectionWhyTitle', e.target.value)} className="input-style mt-1" placeholder={t('Lascia vuoto per nascondere il titolo', 'Leave empty to hide the title')} />
                    </div>
                    <div>
                        <label className="label-style">{t('Titolo sezione Prenotazioni', 'Reservations section title')}</label>
                        <input type="text" value={(draftTheme as any).sectionBookingTitle || ''} onChange={e => updateThemeValue('sectionBookingTitle', e.target.value)} className="input-style mt-1" placeholder="Prenota il tuo Tavolo" />
                    </div>
                    <hr />
                    {/* Salvata subito, indipendente dal pulsante "Salva" del layout */}
                    <SitePasswordControl
                        hint={t('Chi apre il sito vede la schermata “Anteprima riservata” e deve inserire la password. Si salva subito, senza il pulsante Salva.', 'Visitors see the “Private preview” screen and must enter the password. Saved immediately, no need for the Save button.')}
                        load={async () => { const r = await getSitePasswordApi(); return { ok: r.success, protected: r.data?.protected, message: r.message }; }}
                        save={async pw => { const r = await setSitePasswordApi(pw); return { ok: r.success, protected: r.data?.protected, message: r.message }; }}
                        clear={async () => { const r = await clearSitePasswordApi(); return { ok: r.success, protected: r.data?.protected, message: r.message }; }}
                    />
                </div>
            )}

            {/* ── Template ── */}
            {activeTab === 'template' && (
                <TemplateLibrary draftTheme={draftTheme} updateThemeValue={updateThemeValue} updateLanding={updateLanding} />
            )}
        </div>
    );
};

// ─── PreviewPanel ─────────────────────────────────────────────────────────────
// Anteprima live: iframe punta al sito vetrina pubblico `/${localname}?preview=1`.
// Ogni cambio nel pannello manda il `draftTheme` via postMessage, e VenueLandingPage
// lo applica sopra lo stile salvato — così vedi le modifiche in tempo reale senza
// dover salvare. Le foto nuove (logo/hero) vengono mostrate via blob URL locali.

const PreviewPanel: React.FC<{ draftTheme: StyleDto; localname: string }> = ({ draftTheme, localname }) => {
    const t = useT();
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [ready, setReady] = useState(false);
    const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [reloadKey, setReloadKey] = useState(0);

    const src = `/${localname}?preview=1`;
    const publicUrl = `/${localname}`;

    // Quando l'iframe segnala "pronto", marchiamo come ready per iniziare a inviare.
    // Salviamo anche l'ultimo draftTheme in un ref così possiamo rispondere subito al ready.
    const draftRef = useRef(draftTheme);
    useEffect(() => { draftRef.current = draftTheme; }, [draftTheme]);

    useEffect(() => {
        const handler = (e: MessageEvent) => {
            if (e.origin !== window.location.origin) return;
            if (e.data?.type === 'rf-layout-preview-ready') {
                setReady(true);
                // rispondi immediatamente con lo stato corrente
                iframeRef.current?.contentWindow?.postMessage(
                    { type: 'rf-layout-preview', payload: draftRef.current },
                    window.location.origin,
                );
            }
        };
        window.addEventListener('message', handler);
        return () => window.removeEventListener('message', handler);
    }, []);

    // Reset ready quando ricarichi
    useEffect(() => { setReady(false); }, [reloadKey]);

    // Push del draftTheme via postMessage a ogni cambio (debounced 50ms per non spammare).
    // Anche se non ancora ready inviamo: se l'iframe non è pronto verrà perso, ma al ready
    // riceverà comunque lo stato corrente via il responder qui sopra.
    useEffect(() => {
        if (!iframeRef.current?.contentWindow) return;
        const timer = setTimeout(() => {
            iframeRef.current?.contentWindow?.postMessage(
                { type: 'rf-layout-preview', payload: draftTheme },
                window.location.origin,
            );
        }, 50);
        return () => clearTimeout(timer);
    }, [draftTheme, ready]);

    const frameClass = device === 'mobile'
        ? 'w-[375px] h-[800px] rounded-[2rem] ring-8 ring-gray-900 shadow-2xl'
        : 'w-full max-w-[1200px] h-[760px] rounded-lg shadow-2xl ring-1 ring-gray-300';

    return (
        <div className="lg:col-span-2 bg-slate-100 rounded-xl p-3 md:p-5 flex flex-col h-full min-h-[600px] lg:sticky lg:top-20 lg:self-start lg:h-[calc(100vh-6rem)]">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
                    <button
                        onClick={() => setDevice('mobile')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                            device === 'mobile' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                        }`}
                        title="Mobile"
                    >
                        <Smartphone className="w-3.5 h-3.5" /> Mobile
                    </button>
                    <button
                        onClick={() => setDevice('desktop')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                            device === 'desktop' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                        }`}
                        title="Desktop"
                    >
                        <Monitor className="w-3.5 h-3.5" /> Desktop
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setReloadKey(k => k + 1)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-gray-500 hover:bg-white hover:text-gray-800 transition-colors"
                        title={t('Ricarica anteprima', 'Reload preview')}
                    >
                        <RefreshCw className="w-3.5 h-3.5" /> {t('Ricarica', 'Reload')}
                    </button>
                    <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-gray-500 hover:bg-white hover:text-gray-800 transition-colors"
                        title={t('Apri il sito pubblico in una nuova scheda', 'Open the public site in a new tab')}
                    >
                        <ExternalLink className="w-3.5 h-3.5" /> {t('Apri', 'Open')}
                    </a>
                </div>
            </div>

            {/* Frame */}
            <div className="flex-1 flex justify-center items-start overflow-auto p-2">
                <div className={`${frameClass} bg-white overflow-hidden flex-shrink-0 transition-all`}>
                    <iframe
                        key={reloadKey}
                        ref={iframeRef}
                        src={src}
                        title={t('Anteprima sito vetrina', 'Website preview')}
                        className="w-full h-full border-0 bg-white"
                        loading="lazy"
                    />
                </div>
            </div>

            <p className="text-[11px] text-gray-400 text-center mt-2">
                {t('Anteprima live — la navigazione è bloccata. Salva per pubblicare le modifiche.', 'Live preview — navigation is disabled. Save to publish your changes.')}
            </p>
        </div>
    );
};

// ─── Main page ─────────────────────────────────────────────────────────────────

const LayoutPage: React.FC = () => {
    const t = useT();
    const { updateStyle, styles, loading } = useData();
    const { localname } = useParams<{ localname: string }>();
    const [draftTheme, setDraftTheme] = useState<StyleDto>(styles || {
        backgroundGradient: [], cardBackground: "#FFFFFF", primary: "#fb923c", textBody: "#6b7280",
        textOnPrimary: "#FFFFFF", textTitle: "#1f2937", address: "", phone: "",
        facebookUrl: "", instagramUrl: "", heroImageUrl: "", logoUrl: "",
        restaurantName: "Il Tuo Ristorante", cardStyle: "soft", showImages: true, font: "template",
        description: "", openingHours: "", whatsapp: "", tiktokUrl: "",
        features: DEFAULT_FEATURES,
        sectionMenuTitle: "", sectionBookingTitle: "", sectionWhyTitle: "",
        showWhyUs: true, showBooking: true, showTicker: true, landingTemplate: 'default',
    });

    const [activeTab,        setActiveTab]        = useState<ActiveTab>(() => (new URLSearchParams(window.location.search).get('scheda') === 'template' ? 'template' : 'sections'));
    const [activeMobileView, setActiveMobileView] = useState<'edit' | 'preview'>('edit');
    const [logoFile,         setLogoFile]         = useState<File | null>(null);
    const [heroFile,         setHeroFile]         = useState<File | null>(null);
    const [isDirty,          setIsDirty]          = useState(false);
    const { addNotification } = useNotification();

    useEffect(() => {
        if (styles && !isDirty) setDraftTheme(styles);
    }, [styles, isDirty]);

    const backgroundCss = useMemo(() => {
        if (!draftTheme.backgroundGradient?.length) return { backgroundColor: '#F1F5F9' };
        if (draftTheme.backgroundGradient.length === 1) return { backgroundColor: draftTheme.backgroundGradient[0] };
        return { backgroundImage: `linear-gradient(to bottom right, ${draftTheme.backgroundGradient.join(', ')})` };
    }, [draftTheme.backgroundGradient]);

    const updateThemeValue = useCallback((key: string, value: any) => {
        setDraftTheme(prev => ({ ...prev, [key]: value }));
        setIsDirty(true);
    }, []);

    // Sito a sezioni: aggiornamento funzionale (gli upload delle foto sono asincroni e non devono
    // sovrascrivere le modifiche fatte nel frattempo). Senza config si parte dal sito classico.
    const updateLanding: LandingUpdater = useCallback((fn) => {
        setDraftTheme(prev => {
            const current = parseLandingConfig((prev as any).landingConfig) ?? buildInitialConfig(prev);
            return { ...prev, landingConfig: fn(current) };
        });
        setIsDirty(true);
    }, []);

    // Da Gestione menù si arriva con ?stile=marea: lo stile è già in anteprima, si pubblica con Salva
    const [params, setParams] = useSearchParams();
    useEffect(() => {
        const stile = params.get('stile');
        if (stile) setActiveTab('template');
        if (!styles || !isSito(stile)) return;
        const def = TEMPLATE_BY_KEY[stile];
        setDraftTheme(prev => ({
            ...prev, ...(def ? vesteTemplate(def) : {}), landingTemplate: stile,
            landingConfig: applicaSito(stile, parseLandingConfig((prev as any).landingConfig) ?? buildInitialConfig(prev)),
        }) as StyleDto);
        setIsDirty(true);
        setParams({}, { replace: true });
    }, [params, setParams, styles]);

    // Avviso se si chiude la pagina con modifiche non salvate
    useEffect(() => {
        if (!isDirty) return;
        const onBeforeUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [isDirty]);

    const updateFeature = useCallback((idx: number, key: keyof FeatureCard, val: string) => {
        const features = draftTheme.features?.length ? [...draftTheme.features] : [...DEFAULT_FEATURES];
        features[idx] = { ...features[idx], [key]: val };
        updateThemeValue('features', features);
    }, [draftTheme.features, updateThemeValue]);

    const handleBgColorChange = useCallback((i: number, v: string) => {
        const newColors = [...draftTheme.backgroundGradient];
        newColors[i] = v;
        updateThemeValue('backgroundGradient', newColors);
    }, [draftTheme.backgroundGradient, updateThemeValue]);

    const addBgColor = useCallback(() => {
        if (draftTheme.backgroundGradient.length < 3)
            updateThemeValue('backgroundGradient', [...draftTheme.backgroundGradient, '#ffffff']);
    }, [draftTheme.backgroundGradient, updateThemeValue]);

    const removeBgColor = useCallback((i: number) =>
        updateThemeValue('backgroundGradient', draftTheme.backgroundGradient.filter((_, idx) => idx !== i)),
    [draftTheme.backgroundGradient, updateThemeValue]);

    const handleLogoSelect = useCallback((file: File) => {
        setLogoFile(file);
        updateThemeValue('logoUrl', URL.createObjectURL(file));
    }, [updateThemeValue]);

    const handleHeroSelect = useCallback((file: File) => {
        setHeroFile(file);
        updateThemeValue('heroImageUrl', URL.createObjectURL(file));
    }, [updateThemeValue]);

    const handleSaveTheme = async () => {
        const d = draftTheme as any;
        const features: FeatureCard[] = d.features?.length ? d.features : DEFAULT_FEATURES;

        // Sito a sezioni: inviato ripulito (link/colori non validi svuotati); "" = torna al sito classico.
        let landingConfig: string | undefined;
        const cfg = parseLandingConfig(d.landingConfig);
        if (cfg) {
            const clean = cleanConfigForSave(cfg);
            if (configByteSize(clean) > LANDING_MAX_BYTES) {
                addNotification({ message: t("Il sito vetrina è troppo grande (massimo 200 KB): riduci testi o sezioni", "The website is too large (200 KB max): shorten texts or remove sections"), type: "error" });
                return;
            }
            landingConfig = JSON.stringify(clean);
        } else if (parseLandingConfig((styles as any)?.landingConfig)) {
            landingConfig = "";
        }

        const payload: UpdateStyle = {
            ...draftTheme,
            backgroundGradient: draftTheme.backgroundGradient.join(";"),
            cardStyle: draftTheme.cardStyle as "soft" | "rounded" | "sharp",
            description: d.description || "",
            openingHours: d.openingHours || "",
            whatsapp: d.whatsapp || "",
            tiktokUrl: d.tiktokUrl || "",
            legalName: d.legalName || "",
            vatNumber: d.vatNumber || "",
            features: JSON.stringify(features),
            sectionMenuTitle: d.sectionMenuTitle || "",
            sectionBookingTitle: d.sectionBookingTitle || "",
            sectionWhyTitle: d.sectionWhyTitle || "",
            showWhyUs: d.showWhyUs ?? true,
            showBooking: d.showBooking ?? true,
            showTicker: d.showTicker ?? true,
            landingTemplate: d.landingTemplate || "default",
            heroBgColor: d.heroBgColor || "#0e0e0e",
            heroOverlayOpacity: typeof d.heroOverlayOpacity === 'number' ? d.heroOverlayOpacity : 0.6,
            secondaryColor: d.secondaryColor || "#0e0e0e",
            secondaryTextColor: d.secondaryTextColor || "#ffffff",
            font: d.font || "template",
            landingConfig,
        } as any;
        let serverMessage: string | null = null;
        const ok = await updateStyle(payload, logoFile, heroFile, m => { serverMessage = m; });
        if (ok) {
            addNotification({ message: t("Stile modificato", "Style updated"), type: "success" });
            setLogoFile(null);
            setHeroFile(null);
            setIsDirty(false);
        } else {
            addNotification({ message: serverMessage || t("Errore durante il salvataggio dello stile", "Error while saving the style"), type: "error" });
        }
    };

    const removeHero = () => { setHeroFile(null); updateThemeValue('heroImageUrl', "DELETE"); };
    const removeLogo = () => { setLogoFile(null); updateThemeValue('logoUrl', "DELETE"); };

    const panelProps = {
        activeTab, setActiveTab, draftTheme, updateThemeValue,
        handleBgColorChange, removeBgColor, addBgColor,
        handleLogoSelect, handleHeroSelect, removeLogo, removeHero,
        updateFeature, updateLanding,
    };

    return (
        <div className="p-4 md:p-6 bg-slate-50 min-h-screen flex flex-col">
            {loading && <CustomLoading isFullPage />}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{t('Personalizza Aspetto', 'Customise appearance')}</h1>
                    <p className="text-gray-500 mt-1">{t("Modifica l'aspetto del menu e della landing page.", 'Edit the look of the menu and the landing page.')}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                    {isDirty && (
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1" role="status">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" /> {t('Modifiche non salvate', 'Unsaved changes')}
                        </span>
                    )}
                    <button
                        onClick={handleSaveTheme}
                        disabled={!isDirty || loading}
                        className="btn-primary flex-shrink-0 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={isDirty ? t('Ci sono modifiche non salvate', 'There are unsaved changes') : undefined}
                    >
                        <Save className="w-5 h-5" /><span>{t('Salva Modifiche', 'Save changes')}{isDirty ? ' *' : ''}</span>
                    </button>
                </div>
            </div>

            <div className="hidden lg:grid grid-cols-1 lg:grid-cols-3 gap-8 flex-grow">
                <ControlPanel {...panelProps} />
                <PreviewPanel draftTheme={draftTheme} localname={localname || ''} />
            </div>

            <div className="lg:hidden flex flex-col flex-grow mb-16">
                {activeMobileView === 'edit'
                    ? <ControlPanel {...panelProps} />
                    : <PreviewPanel draftTheme={draftTheme} localname={localname || ''} />
                }
            </div>

            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[-2px_0_8px_rgba(0,0,0,0.1)] border-t z-40 flex justify-around">
                <button onClick={() => setActiveMobileView('edit')} className={`flex-1 flex flex-col items-center p-3 text-sm font-semibold ${activeMobileView === 'edit' ? 'text-primary' : 'text-gray-500'}`}>
                    <Pencil className="w-6 h-6" /><span>{t('Modifica', 'Edit')}</span>
                </button>
                <button onClick={() => setActiveMobileView('preview')} className={`flex-1 flex flex-col items-center p-3 text-sm font-semibold ${activeMobileView === 'preview' ? 'text-primary' : 'text-gray-500'}`}>
                    <Eye className="w-6 h-6" /><span>{t('Anteprima', 'Preview')}</span>
                </button>
            </div>
        </div>
    );
};

export default LayoutPage;
