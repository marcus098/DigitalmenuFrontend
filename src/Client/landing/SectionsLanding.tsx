import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, BookOpen, ChevronLeft, ChevronRight, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useData } from '../../Context/DataContext';
import { resolveImageUrl } from '../../Utilities/Utilities';
import { useCanOrder } from '../../Utilities/entitlements';
import { useMenuLook } from '../../Components/Client/MenuThemeProvider';
import {
    AboutEditorial, AboutNote, GalleryCollage, GalleryFilmstrip, GalleryLookbook,
    HeroArch, HeroBoard, HeroCard, HeroEditorial, HeroPoster, HeroSplitFull,
    HighlightsIndex, HighlightsMenu, HighlightsPolaroid,
} from './PrintSections';
import { MenuMastheadTitle, MenuPrice, MenuRule } from '../../Components/Client/MenuPrimitives';
import ClientCategoriesList from '../../Components/Client/ClientCategoriesList';
import type { MenuTokens } from '../menuTheme';
import type { ProductDto } from '../../types';
import { BookingForm, Btn, FbIcon, FeatureIcon, IgIcon, isDarkColor, LandingProps, legalLine, SectionTitle, TkIcon } from './LandingPrimitives';
import { Lightbox, useLightbox, Zoomable } from './Lightbox';
import { alle, fmtMin, Interval, liveStatus, parseRange, RomeNow, useRomeNow, weekIntervals } from './liveHours';
import { useSitoT } from './lingua';
import {
    AboutSection, AnnouncementSection, CategoriesSection, ContactSection, DayHours, FeaturesSection, FONT_PAIRINGS, fontPairingHref, GallerySection,
    HeroSection, HighlightsSection, HoursSection, LandingButton, LandingConfig, LandingGlobal, LandingSection, LocationSection,
    mailHref, mapsEmbedUrl, mapsSearchUrl, OfferSection, ReservationsSection, safeHttpsUrl, safeImageSrc, safeLinkHref, SectionStyle,
    telHref, TestimonialsSection, TextSection, toVideoEmbed, validHex, VideoSection, WEEKDAYS, whatsappHref,
} from './landingConfig';

/**
 * Sito vetrina "a sezioni" (StyleDto.landingConfig): stesse fondamenta del sito classico
 * (token del template, pulsanti, modulo di prenotazione) ma con sezioni ordinate, attivabili
 * e personalizzabili dal ristoratore. Tutti i testi sono resi come testo; i link passano
 * dagli helper di landingConfig (solo https / tel / mailto, video solo YouTube/Vimeo).
 */

interface Props extends LandingProps {
    config: LandingConfig;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const imgUrl = (src: string | undefined | null): string => {
    const s = safeImageSrc(src);
    if (!s) return '';
    return s.startsWith('blob:') ? s : resolveImageUrl(s, '');
};

/** Foto di un piatto: come nel menu (ProductListItem), percorso del bucket + immagine; https lasciati così. */
const productImg = (src: string | undefined | null): string => {
    const s = (src || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s) || s.startsWith('blob:')) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '';
    return `${process.env.REACT_APP_BUCKET_URL ?? ''}${s}`;
};

const cssUrl = (u: string) => `url("${u.replace(/["\\\n\r]/g, '')}")`;
const mix = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const BUTTON_RADIUS: Record<LandingGlobal['buttonShape'], string | undefined> = {
    template: undefined, square: '0px', rounded: '10px', pill: '999px',
};

const SPACING: Record<SectionStyle['spacing'], string> = {
    compact: 'py-8', normal: 'py-12', airy: 'py-20 md:py-28',
};

/** Variabili colore della sezione: sfondi pieni o foto invertono testi, filetti e pulsanti. */
function sectionColors(st: SectionStyle, t: MenuTokens): React.CSSProperties {
    let bg: string | null = null;
    let fg: string | null = null;
    const extra: Record<string, string> = {};
    if (st.bg === 'primary') {
        bg = t.accent; fg = t.accentText;
        extra['--menu-accent'] = t.accentText; extra['--menu-accent-text'] = t.accent;
    } else if (st.bg === 'secondary') {
        bg = t.secondary; fg = t.secondaryText;
        extra['--menu-secondary'] = t.secondaryText; extra['--menu-secondary-text'] = t.secondary;
    } else if (st.bg === 'custom') {
        bg = validHex(st.bgColor) || t.surface;
        fg = isDarkColor(bg) ? '#ffffff' : '#141414';
    } else if (st.bg === 'image') {
        const u = imgUrl(st.bgImage?.src);
        if (u) {
            const o = Math.max(0, Math.min(0.9, st.bgOverlay));
            return {
                backgroundImage: `linear-gradient(rgba(0,0,0,${o}), rgba(0,0,0,${o})), ${cssUrl(u)}`,
                backgroundSize: 'cover', backgroundPosition: 'center',
                ...fgVars('#ffffff'),
            } as React.CSSProperties;
        }
    }
    if (!bg || !fg) return {};
    return { background: bg, ...fgVars(fg), ...extra } as React.CSSProperties;
}

function fgVars(fg: string): Record<string, string> {
    return {
        color: fg,
        '--menu-text': fg,
        '--menu-muted': mix(fg, 78),
        '--menu-emph': fg,
        '--menu-rule': mix(fg, 40),
        '--menu-border': mix(fg, 22),
        '--menu-card': mix(fg, 8),
    };
}

function cardStyle(g: LandingGlobal, look: MenuTokens['look']): React.CSSProperties {
    const base: React.CSSProperties = { background: 'var(--menu-card)', borderRadius: 'var(--menu-radius)' };
    switch (g.cardStyle) {
        case 'flat': return base;
        case 'bordered': return { ...base, border: '1px solid var(--menu-border)' };
        // "Con ombra": un foglio sollevato di un millimetro dal tavolo, non l'alone sfumato delle app
        case 'shadow': return { ...base, border: '1px solid var(--menu-border)', boxShadow: '0 2px 0 var(--menu-border)' };
        default: return {
            ...base,
            border: look.cardBorder === 'heavy' ? '2px solid var(--menu-text)' : look.cardBorder === 'none' ? 'none' : '1px solid var(--menu-border)',
            boxShadow: look.offsetShadow ? '5px 5px 0 var(--menu-text)' : 'none',
        };
    }
}

const Paragraphs: React.FC<{ text: string; className?: string; style?: React.CSSProperties }> = ({ text, className, style }) => (
    <>
        {text.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean).map((t, i) => (
            <p key={i} className={`${i > 0 ? 'mt-4' : ''} ${className || ''}`} style={{ whiteSpace: 'pre-line', ...style }}>{t}</p>
        ))}
    </>
);

const Wave: React.FC = () => (
    <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="block w-full h-4 md:h-6" aria-hidden="true">
        <path d="M0 12 C 150 0, 300 24, 450 12 S 750 0, 900 12 S 1150 24, 1200 12" fill="none" stroke="var(--menu-rule)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
);

/**
 * Animazioni allo scroll: la classe che nasconde gli elementi (.lp-anim) viene messa solo dopo
 * che l'IntersectionObserver è partito. Niente observer / reduced motion = tutto visibile subito.
 */
function useReveal(rootRef: React.RefObject<HTMLDivElement | null>, enabled: boolean, deps: unknown): boolean {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const root = rootRef.current;
        const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!enabled || !root || typeof IntersectionObserver === 'undefined' || reduce) {
            setReady(false);
            return;
        }
        const io = new IntersectionObserver(entries => {
            for (const e of entries) {
                if (e.isIntersecting) {
                    e.target.classList.add('lp-visible');
                    io.unobserve(e.target);
                }
            }
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
        const watch = (el: Element) => { if (!el.classList.contains('lp-visible')) io.observe(el); };
        root.querySelectorAll('[data-reveal]').forEach(watch);
        // Sezioni che compaiono dopo (categorie/piatti caricati più tardi, modifiche nell'anteprima) o a cui
        // React riscrive la classe (perdendo lp-visible): senza questo resterebbero nascoste per sempre.
        const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(records => {
            for (const r of records) {
                if (r.type === 'attributes') {
                    if (r.target instanceof Element && r.target.hasAttribute('data-reveal')) watch(r.target);
                    continue;
                }
                r.addedNodes.forEach(n => {
                    if (!(n instanceof Element)) return;
                    if (n.hasAttribute('data-reveal')) watch(n);
                    n.querySelectorAll('[data-reveal]').forEach(watch);
                });
            }
        });
        mo?.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-reveal'] });
        setReady(true);
        return () => { io.disconnect(); mo?.disconnect(); };
    }, [rootRef, enabled, deps]);
    return ready;
}

// ─── Contesto di rendering ────────────────────────────────────────────────────

interface Ctx {
    p: Props;
    t: MenuTokens;
    g: LandingGlobal;
    wrap: string;
    bookingOn: boolean;
    reservationsId: string | null;
    products: Map<number, ProductDto>;
    animate: boolean;
    /** Orari della prima sezione Orari (anche se nascosta): servono all'avviso "Aperto ora" e alla linea del tempo. */
    hoursDays: DayHours[] | null;
    /** Prima formula a prezzo fisso attiva: l'intestazione dice "Apericena fino alle 22:00" mentre è in corso. */
    offer: OfferSection | null;
}

const alignOf = (a: 'template' | 'left' | 'center', t: MenuTokens) => (a === 'template' ? t.look.align === 'center' : a === 'center');

const DEFAULT_BUTTON_LABEL: Record<LandingButton['action'], string> = {
    menu: 'Sfoglia il menù', reserve: 'Prenota un tavolo', call: 'Chiama', whatsapp: 'Scrivici su WhatsApp', link: 'Scopri di più', takeaway: 'Asporto',
};

interface ResolvedButton { label: string; onClick?: () => void; href?: string }

function resolveButton(b: LandingButton, c: Ctx): ResolvedButton | null {
    const label = b.label.trim() || DEFAULT_BUTTON_LABEL[b.action];
    switch (b.action) {
        case 'menu': return { label, onClick: c.p.goToMenu };
        case 'takeaway': return c.p.goToTakeaway ? { label, onClick: c.p.goToTakeaway } : null;
        case 'reserve': {
            if (!c.bookingOn || !c.reservationsId) return null;
            const id = c.reservationsId;
            return { label, onClick: () => c.p.scrollTo(`sec-${id}`) };
        }
        case 'call': { const h = telHref(c.p.phone); return h ? { label, href: h } : null; }
        case 'whatsapp': { const h = whatsappHref(c.p.whatsapp); return h ? { label, href: h } : null; }
        case 'link': { const h = safeLinkHref(b.href); return h ? { label, href: h } : null; }
    }
}

// ─── Orari vivi ───────────────────────────────────────────────────────────────

/** Velo "sfumato" della foto: chiaro in alto, pieno in basso e a sinistra, poi sfuma nel fondo pagina. */
const fadeScrim = (color: string, opacity: number): string => {
    const a = (x: number) => mix(color, Math.round(Math.max(0, Math.min(1, x)) * 100));
    return `linear-gradient(180deg, ${a(opacity * 0.9)} 0%, ${a(opacity * 0.15)} 38%, ${a(opacity * 1.6)} 84%, var(--menu-bg) 100%),`
        + ` linear-gradient(90deg, ${a(opacity * 1.5)} 0%, ${a(opacity * 0.4)} 55%, transparent 100%)`;
};

/** Minuti "assoluti" della formula in corso adesso (gestisce la fascia dopo mezzanotte). */
const inRange = (iv: Interval, min: number) => (min >= iv.start && min < iv.end) || (iv.end > 1440 && min < iv.end - 1440);

/**
 * "● Aperto ora · chiude all'01:00   Apericena fino alle 22:00": calcolato dalla sezione Orari sull'ora di Roma.
 * Senza orari leggibili non compare nulla (meglio niente che un'informazione sbagliata).
 */
const LiveBadge: React.FC<{ c: Ctx; now: RomeNow; centered: boolean }> = ({ c, now, centered }) => {
    const st = liveStatus(c.hoursDays || undefined, now);
    if (!st) return null;
    let extra = '';
    const o = c.offer;
    const oiv = o ? parseRange(o.time) : null;
    if (st.open && o && oiv && inRange(oiv, now.min)) extra = `${o.title.trim() || 'Formula'} fino ${alle(oiv.end)}`;
    return (
        <p className={`lp-live ${st.open ? 'is-open' : ''} ${centered ? 'justify-center' : ''}`} role="status">
            <span className="lp-live-main"><span className="lp-live-dot" aria-hidden="true" />{st.text}</span>
            {extra && <span className="lp-live-extra">{extra}</span>}
        </p>
    );
};

// ─── Hero ─────────────────────────────────────────────────────────────────────

const HERO_HEIGHT: Record<HeroSection['height'], string> = {
    // --lp-bar-h: altezza della barra azioni sul telefono (0 se spenta), così i pulsanti non finiscono sotto
    medium: 'min(60vh, 520px)', large: 'min(82vh, 700px)', full: 'calc(100svh - 60px - var(--lp-bar-h, 0px))',
};

const HeroView: React.FC<{ s: HeroSection; c: Ctx }> = ({ s, c }) => {
    const { p, t, wrap } = c;
    const imgs = s.images.map(i => ({ url: imgUrl(i.src), alt: i.alt })).filter(i => i.url);
    const variant = s.variant === 'template' ? (t.look.hero === 'overlay' ? 'image' : 'masthead') : s.variant;
    const centered = alignOf(s.align, t);
    const overlayColor = validHex(s.overlayColor) || p.heroBgColor;
    const overlayOpacity = s.overlayOpacity ?? p.heroOverlayOpacity;
    const heroDark = isDarkColor(overlayColor);
    const heroText = heroDark ? '#ffffff' : '#141414';
    const title = s.title.trim() || p.name;
    const subtitle = s.subtitle.trim() || p.description;
    const facts = s.showFacts ? [p.address, p.hours].filter(Boolean) : [];
    const minHeight = HERO_HEIGHT[s.height];
    const reveal = c.animate && s.style.animation !== 'none' ? s.style.animation : undefined;

    // Logo sopra il titolo e avviso "Aperto ora" (campi di dicembre 2026, spenti nei config precedenti)
    const logoUrl = imgUrl(s.logo?.src);
    const mark = logoUrl
        ? <img src={logoUrl} alt={s.logo?.alt.trim() || p.name} className={`lp-hero-logo lp-hero-logo--${s.logoSize}`} />
        : null;
    const now = useRomeNow(s.liveStatus);
    const status = s.liveStatus ? <LiveBadge c={c} now={now} centered={centered} /> : null;

    // Slideshow: cambio foto automatico (fermo con "riduci movimento")
    const [slide, setSlide] = useState(0);
    const count = variant === 'slideshow' ? imgs.length : 0;
    useEffect(() => {
        if (count < 2) return;
        if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const id = window.setInterval(() => setSlide(x => (x + 1) % count), Math.max(3, s.interval) * 1000);
        return () => window.clearInterval(id);
    }, [count, s.interval]);
    const active = count ? slide % count : 0;

    const ctas = (onPhoto: boolean) => {
        const list = s.buttons.map(b => resolveButton(b, c)).filter((b): b is ResolvedButton => !!b);
        const takeaway = s.showTakeaway && !!p.goToTakeaway;
        if (!list.length && !takeaway) return null;
        return (
            <div className={`flex flex-col sm:flex-row flex-wrap gap-3 mt-8 ${centered ? 'sm:justify-center' : ''}`}>
                {list.map((b, i) => (
                    i === 0
                        ? <Btn key={i} onClick={b.onClick} href={b.href}>{b.label}</Btn>
                        : onPhoto
                            ? <Btn key={i} variant="ghost" ghostColor={heroText} onClick={b.onClick} href={b.href}>{b.label}</Btn>
                            : <Btn key={i} variant="secondary" onClick={b.onClick} href={b.href}>{b.label}</Btn>
                ))}
                {takeaway && <Btn variant="ghost" ghostColor={onPhoto ? heroText : undefined} onClick={p.goToTakeaway}>Asporto</Btn>}
                {takeaway && p.goToDelivery && <Btn variant="ghost" ghostColor={onPhoto ? heroText : undefined} onClick={p.goToDelivery}>Consegna a domicilio</Btn>}
            </div>
        );
    };
    /** Avviso orari + pulsanti (le intestazioni "da stampa" ricevono tutto nello slot dei pulsanti). */
    const actions = (onPhoto: boolean) => (status ? <>{status}{ctas(onPhoto)}</> : ctas(onPhoto));

    if (variant === 'image' || variant === 'slideshow') {
        const shown = variant === 'slideshow' ? imgs : imgs.slice(0, 1);
        return (
            <section id={`sec-${s.id}`} className="relative overflow-hidden" style={{ backgroundColor: overlayColor, minHeight }}>
                {shown.length > 0 && (
                    <>
                        {shown.map((im, i) => (
                            <img
                                key={im.url + i}
                                src={im.url}
                                alt={i === active ? im.alt : ''}
                                aria-hidden={i === active ? undefined : true}
                                className={`absolute inset-0 w-full h-full object-cover ${variant === 'slideshow' ? 'lp-slide' : 'menu-hero-img'}`}
                                style={{ opacity: variant === 'slideshow' ? (i === active ? 1 : 0) : 1 }}
                                loading={i === 0 ? 'eager' : 'lazy'}
                            />
                        ))}
                        {s.scrim === 'fade'
                            // velo sfumato: leggero in alto, pieno in basso e a sinistra dove sta il testo, poi sfuma nel fondo pagina
                            ? <div className="absolute inset-0" aria-hidden="true" style={{ background: fadeScrim(overlayColor, overlayOpacity) }} />
                            : <div className="absolute inset-0" style={{ backgroundColor: overlayColor, opacity: overlayOpacity }} />}
                    </>
                )}
                <div data-reveal={reveal} className={`relative ${wrap} flex flex-col justify-end ${centered ? 'text-center items-center' : ''}`} style={{ minHeight, paddingTop: 96, paddingBottom: 56 }}>
                    {facts.length > 0 && <p className="lp-facts" style={{ color: heroText, opacity: 0.85 }}>{facts.join(' · ')}</p>}
                    {mark}
                    <h1 className="menu-h mt-3" style={{
                        color: heroText,
                        // un nome sta su una riga enorme; una frase ("Il locale che non c'era.") va più piccola
                        fontSize: title.length > 18 ? 'clamp(2.4rem, 9.5vw, 5.4rem)' : 'clamp(3rem, 15vw, 7.5rem)',
                        lineHeight: title.length > 18 ? 1.02 : 0.95,
                        maxWidth: title.length > 18 ? '16ch' : undefined,
                        textShadow: shown.length && heroDark ? '0 1px 2px rgba(0,0,0,0.35)' : 'none',
                    }}>
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-4 max-w-xl" style={{ color: heroText, opacity: 0.9, fontSize: 'clamp(1rem, 3.6vw, 1.25rem)', lineHeight: 1.45 }}>{subtitle}</p>
                    )}
                    {status && <div style={{ color: heroText }}>{status}</div>}
                    {ctas(true)}
                    {count > 1 && (
                        <div className="flex gap-2 mt-8" role="group" aria-label="Foto">
                            {imgs.map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setSlide(i)}
                                    aria-label={`Foto ${i + 1} di ${imgs.length}`}
                                    aria-current={i === active ? 'true' : undefined}
                                    className="menu-focus h-2.5 rounded-full transition-all"
                                    style={{ width: i === active ? 26 : 10, background: heroText, opacity: i === active ? 0.95 : 0.45 }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        );
    }

    if (variant === 'poster' || variant === 'card' || variant === 'board' || variant === 'editorial' || variant === 'split-full' || variant === 'arch') {
        const im = imgs[0] ? { url: imgs[0].url, alt: imgs[0].alt } : undefined;
        const onCategory = (id: number) => p.navigate(`/${p.localname}/Products/${id}`);
        const base = { id: s.id, t, title, subtitle, facts, image: im, ctas: actions(false), reveal, logo: p.logoImg, mark };
        if (variant === 'poster') return <HeroPoster {...base} />;
        if (variant === 'card') return <HeroCard {...base} categories={p.categories} onCategory={onCategory} />;
        if (variant === 'editorial') return <HeroEditorial {...base} />;
        if (variant === 'split-full') return <HeroSplitFull {...base} />;
        if (variant === 'arch') return <HeroArch {...base} />;
        return <HeroBoard {...base} categories={p.categories} onCategory={onCategory} hours={s.showFacts ? p.hours : ''} />;
    }

    if (variant === 'split') {
        const im = imgs[0];
        return (
            <section id={`sec-${s.id}`} className="overflow-hidden" style={sectionColors(s.style, t)}>
                <div className={`${wrap} grid grid-cols-1 ${im ? 'md:grid-cols-2' : ''} gap-8 md:gap-12 items-center py-10 md:py-16`} style={{ minHeight: s.height === 'medium' ? undefined : minHeight }}>
                    <div data-reveal={reveal} className={centered ? 'text-center flex flex-col items-center' : ''}>
                        {facts.length > 0 && <p className="lp-facts">{facts.join(' · ')}</p>}
                        {mark}
                        <h1 className="menu-h mt-3" style={{ fontSize: 'clamp(2.6rem, 9vw, 5.5rem)', lineHeight: 0.98, textAlign: centered ? 'center' : 'left' }}>{title}</h1>
                        {subtitle && <p className="mt-4 max-w-xl" style={{ color: 'var(--menu-muted)', fontSize: 'clamp(1rem, 3.4vw, 1.2rem)', lineHeight: 1.5 }}>{subtitle}</p>}
                        {actions(false)}
                    </div>
                    {im && (
                        <div className="relative overflow-hidden" style={{ aspectRatio: '4 / 5', maxHeight: minHeight, borderRadius: 'var(--menu-radius)', backgroundColor: overlayColor }}>
                            <img src={im.url} alt={im.alt} className="absolute inset-0 w-full h-full object-cover" />
                        </div>
                    )}
                </div>
            </section>
        );
    }

    if (variant === 'minimal') {
        return (
            <section id={`sec-${s.id}`} style={sectionColors(s.style, t)}>
                <div data-reveal={reveal} className={`${wrap} flex flex-col justify-center ${centered ? 'text-center items-center' : ''}`} style={{ minHeight: s.height === 'medium' ? 280 : s.height === 'large' ? 440 : minHeight, paddingTop: 56, paddingBottom: 56 }}>
                    {mark || (p.logoImg && <img src={p.logoImg} alt="" className="w-16 h-16 object-cover mb-6" style={{ borderRadius: 'var(--menu-radius)' }} />)}
                    {facts.length > 0 && <p className="lp-facts">{facts.join(' · ')}</p>}
                    <h1 className="menu-h mt-3" style={{ fontSize: 'clamp(3rem, 13vw, 6.5rem)', lineHeight: 0.95, textAlign: centered ? 'center' : 'left' }}>{title}</h1>
                    {subtitle && <p className="mt-5 max-w-xl" style={{ color: 'var(--menu-muted)', fontSize: 'clamp(1.05rem, 3.8vw, 1.3rem)', lineHeight: 1.5 }}>{subtitle}</p>}
                    {actions(false)}
                </div>
            </section>
        );
    }

    // masthead: come il sito classico dei template "a testata"
    const im = imgs[0];
    return (
        <div id={`sec-${s.id}`}>
            <section data-reveal={reveal} className={`${wrap} pt-12 md:pt-20 pb-10 ${centered ? 'text-center' : ''}`}>
                {mark ? <div className={centered ? 'flex justify-center' : ''}>{mark}</div> : p.logoImg && (
                    <img src={p.logoImg} alt="" className={`w-16 h-16 object-cover mb-6 ${centered ? 'mx-auto' : ''}`} style={{ borderRadius: 'var(--menu-radius)' }} />
                )}
                {facts.length > 0 && <p className="lp-facts">{facts.join(' · ')}</p>}
                {c.t.look.headerStyle === 'plain'
                    ? <h1 className="menu-h mt-3" style={{ fontSize: 'clamp(3rem, 14vw, 6.5rem)', lineHeight: 0.95, textAlign: centered ? 'center' : 'left' }}>{title}</h1>
                    : <div className="mt-4"><MenuMastheadTitle name={title} fontSize="clamp(2.6rem, 12vw, 5.6rem)" centered={centered} /></div>}
                <MenuRule className={`mt-7 mb-6 ${centered ? 'mx-auto' : ''}`} style={{ maxWidth: centered ? 360 : undefined }} />
                {subtitle && (
                    <p className={`max-w-xl ${centered ? 'mx-auto' : ''}`} style={{ color: 'var(--menu-muted)', fontSize: 'clamp(1.05rem, 3.8vw, 1.3rem)', lineHeight: 1.5 }}>
                        {subtitle}
                    </p>
                )}
                {actions(false)}
            </section>
            {im && (
                <figure className={`${wrap} pb-4`}>
                    <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 9', borderRadius: 'var(--menu-radius)', backgroundColor: overlayColor }}>
                        <img src={im.url} alt={im.alt} className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                </figure>
            )}
        </div>
    );
};

// ─── Sezioni di contenuto ─────────────────────────────────────────────────────

type ViewProps<S> = { s: S; c: Ctx; centered: boolean };

const AboutView: React.FC<ViewProps<AboutSection>> = ({ s, c, centered }) => {
    const u = imgUrl(s.image?.src);
    if (!u && !s.text.trim()) return null;
    const pimg = u ? { url: u, alt: s.image?.alt || '', caption: s.image?.caption } : undefined;
    if (s.variant === 'editorial') return <AboutEditorial title={s.title.trim()} eyebrow={s.eyebrow} text={s.text} image={pimg} />;
    if (s.variant === 'note') return <AboutNote title={s.title.trim()} text={s.text} image={pimg} signature={c.p.name} />;
    return (
        <div className={`grid grid-cols-1 ${u ? 'md:grid-cols-2' : ''} gap-8 md:gap-12 items-center`}>
            {u && (
                <div className={`lp-item relative overflow-hidden ${s.imagePosition === 'right' ? 'md:order-2' : ''}`} style={{ aspectRatio: '4 / 3', borderRadius: 'var(--menu-radius)' }}>
                    <img src={u} alt={s.image?.alt || ''} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                </div>
            )}
            <div className="lp-item" style={{ ['--i' as any]: 1 }}>
                {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
                <div className={`${s.title.trim() ? '-mt-2' : ''} ${centered ? 'text-center' : ''}`} style={{ color: 'var(--menu-muted)', fontSize: '1.02rem', lineHeight: 1.7 }}>
                    <Paragraphs text={s.text} />
                </div>
            </div>
        </div>
    );
};

const GalleryView: React.FC<ViewProps<GallerySection>> = ({ s, centered }) => {
    const items = s.items.map(i => ({ ...i, url: imgUrl(i.src) })).filter(i => i.url);
    const track = useRef<HTMLDivElement>(null);
    const lb = useLightbox(s.lightbox);
    if (!items.length) return null;
    const caption = (text?: string) => text?.trim()
        ? <figcaption className="mt-2 text-sm" style={{ color: 'var(--menu-muted)' }}>{text}</figcaption>
        : null;
    const pimgs = items.map(i => ({ url: i.url, alt: i.alt, caption: i.caption }));
    const zoom = lb.openAt;
    const zoomLabel = (alt: string, i: number) => `Ingrandisci la foto ${i + 1}${alt ? `: ${alt}` : ''}`;
    // La lightbox sta in un portale: va bene accanto al titolo in ogni impaginazione
    const head = (
        <>
            {s.title.trim() ? <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} /> : null}
            {s.lightbox && <Lightbox items={pimgs} index={lb.index} onClose={lb.close} onIndex={lb.setIndex} />}
        </>
    );

    if (s.layout === 'filmstrip') return <>{head}<GalleryFilmstrip items={pimgs} label={s.title || 'Galleria'} zoom={zoom} /></>;
    if (s.layout === 'collage') return <>{head}<GalleryCollage items={pimgs} zoom={zoom} /></>;
    if (s.layout === 'lookbook') return <>{head}<GalleryLookbook items={pimgs} zoom={zoom} /></>;

    if (s.layout === 'carousel') {
        const scroll = (dir: 1 | -1) => {
            const el = track.current;
            if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
        };
        return (
            <>
                {head}
                <div className="relative">
                    <div ref={track} className="lp-scroll-snap flex gap-4 overflow-x-auto pb-3" tabIndex={0} aria-label={s.title || 'Galleria'} role="region">
                        {items.map((im, i) => (
                            <figure key={i} className="lp-item shrink-0 w-[82%] sm:w-[48%] lg:w-[38%]" style={{ ['--i' as any]: i }}>
                                <div className="relative overflow-hidden" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--menu-radius)' }}>
                                    <Zoomable onOpen={zoom(i)} label={zoomLabel(im.alt, i)} className="absolute inset-0">
                                        <img src={im.url} alt={im.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                                    </Zoomable>
                                </div>
                                {caption(im.caption)}
                            </figure>
                        ))}
                    </div>
                    {items.length > 1 && (
                        <div className={`flex gap-2 mt-3 ${centered ? 'justify-center' : 'justify-end'}`}>
                            <button type="button" onClick={() => scroll(-1)} aria-label="Foto precedenti" className="menu-focus w-11 h-11 inline-flex items-center justify-center" style={{ border: '1px solid var(--menu-rule)', borderRadius: 'var(--lp-btn-radius, var(--menu-radius))' }}>
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button type="button" onClick={() => scroll(1)} aria-label="Foto successive" className="menu-focus w-11 h-11 inline-flex items-center justify-center" style={{ border: '1px solid var(--menu-rule)', borderRadius: 'var(--lp-btn-radius, var(--menu-radius))' }}>
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </>
        );
    }

    if (s.layout === 'masonry') {
        return (
            <>
                {head}
                <div className="columns-2 md:columns-3 gap-3 md:gap-4">
                    {items.map((im, i) => (
                        <figure key={i} className="lp-item mb-3 md:mb-4" style={{ breakInside: 'avoid', ['--i' as any]: i }}>
                            <Zoomable onOpen={zoom(i)} label={zoomLabel(im.alt, i)}>
                                <img src={im.url} alt={im.alt} loading="lazy" className="w-full h-auto block" style={{ borderRadius: 'var(--menu-radius)' }} />
                            </Zoomable>
                            {caption(im.caption)}
                        </figure>
                    ))}
                </div>
            </>
        );
    }

    return (
        <>
            {head}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                {items.map((im, i) => (
                    <figure key={i} className="lp-item" style={{ ['--i' as any]: i }}>
                        <div className="relative overflow-hidden" style={{ aspectRatio: '1 / 1', borderRadius: 'var(--menu-radius)' }}>
                            <Zoomable onOpen={zoom(i)} label={zoomLabel(im.alt, i)} className="absolute inset-0">
                                <img src={im.url} alt={im.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                            </Zoomable>
                        </div>
                        {caption(im.caption)}
                    </figure>
                ))}
            </div>
        </>
    );
};

const FeaturesView: React.FC<ViewProps<FeaturesSection>> = ({ s, centered }) => {
    if (!s.items.length) return null;
    return (
        <>
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            {/* Righe di un elenco, non quattro "box con icona": numero, titolo, frase. */}
            <ol className={`lp-facts-list ${centered ? 'max-w-3xl mx-auto' : ''}`}>
                {s.items.map((f, i) => (
                    <li key={i} className="lp-item" style={{ ['--i' as any]: i }}>
                        <span className="lp-facts-num" aria-hidden="true">
                            <FeatureIcon icon={f.icon} className="w-4 h-4" style={{ color: 'var(--menu-emph)' }} />
                        </span>
                        <span>
                            <span className="menu-h lp-facts-title">{f.title}</span>
                            {f.sub && <span className="lp-facts-sub">{f.sub}</span>}
                        </span>
                    </li>
                ))}
            </ol>
        </>
    );
};

const priceOf = (pr: ProductDto) => (pr.options?.length ? pr.options[0].price : 0);

const HighlightsView: React.FC<ViewProps<HighlightsSection>> = ({ s, c, centered }) => {
    const list = s.productIds.map(id => c.products.get(id)).filter((x): x is ProductDto => !!x && x.available);
    if (!list.length) return null;
    const open = (pr: ProductDto) => c.p.navigate(`/${c.p.localname}/Products/${pr.idCategory}`);
    const head = s.title.trim() ? <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} /> : null;
    const hp = { list, showPrices: s.showPrices, open, img: productImg, t: c.t };
    if (s.layout === 'menu') return <>{head}<HighlightsMenu {...hp} /></>;
    if (s.layout === 'polaroid') return <>{head}<HighlightsPolaroid {...hp} /></>;
    if (s.layout === 'index') return <>{head}<HighlightsIndex {...hp} /></>;

    if (s.layout === 'list') {
        return (
            <>
                {head}
                <ul className="max-w-3xl mx-auto">
                    {list.map((pr, i) => {
                        const u = productImg(pr.image);
                        return (
                            <li key={pr.id} className="lp-item" style={{ borderTop: '1px solid var(--menu-border)', ['--i' as any]: i }}>
                                <button type="button" onClick={() => open(pr)} className="menu-focus menu-row w-full text-left flex items-center gap-4 py-4 px-1">
                                    {u && <img src={u} alt="" loading="lazy" className="w-14 h-14 object-cover flex-shrink-0" style={{ borderRadius: 'var(--menu-radius)' }} />}
                                    <span className="flex-1 min-w-0">
                                        <span className="flex items-baseline">
                                            <span className="menu-h truncate" style={{ fontSize: '1.15rem' }}>{pr.name}</span>
                                            {s.showPrices && <><span className="menu-leader" /><MenuPrice value={priceOf(pr)} from={(pr.options?.length || 0) > 1} /></>}
                                        </span>
                                        {pr.description && <span className="block mt-1 text-sm line-clamp-2" style={{ color: 'var(--menu-muted)' }}>{pr.description}</span>}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </>
        );
    }

    return (
        <>
            {head}
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {list.map((pr, i) => {
                    const u = productImg(pr.image);
                    return (
                        <li key={pr.id} className="lp-item" style={{ ['--i' as any]: i }}>
                            <button type="button" onClick={() => open(pr)} className="menu-focus w-full h-full text-left overflow-hidden flex flex-col transition-transform hover:-translate-y-0.5" style={cardStyle(c.g, c.t.look)}>
                                {u && (
                                    <span className="relative block w-full" style={{ aspectRatio: '4 / 3' }}>
                                        <img src={u} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                                    </span>
                                )}
                                <span className="block p-4">
                                    <span className="menu-h block" style={{ fontSize: '1.2rem', lineHeight: 1.2 }}>{pr.name}</span>
                                    {pr.description && <span className="block mt-1.5 text-sm line-clamp-2" style={{ color: 'var(--menu-muted)' }}>{pr.description}</span>}
                                    {s.showPrices && <span className="block mt-3"><MenuPrice value={priceOf(pr)} from={(pr.options?.length || 0) > 1} /></span>}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </>
    );
};

const Stars: React.FC<{ n: number }> = ({ n }) => (
    <span className="inline-flex gap-0.5 align-middle" role="img" aria-label={`${n} stelle su 5`}>
        {[1, 2, 3, 4, 5].map(i => (
            <Star key={i} className="w-3.5 h-3.5" aria-hidden="true" style={{ color: 'var(--menu-emph)', fill: i <= n ? 'currentColor' : 'transparent', opacity: i <= n ? 1 : 0.35 }} />
        ))}
    </span>
);

/**
 * Recensioni come citazioni stampate (la prima grande, le altre in colonna), non schede con stelle:
 * è così che i giornali e le guide riportano un giudizio.
 */
const TestimonialsView: React.FC<ViewProps<TestimonialsSection>> = ({ s, centered }) => {
    const items = s.items.filter(t => t.text.trim());
    if (!items.length) return null;
    const [first, ...rest] = items;
    const by = (q: typeof first) => (
        <p className="lp-quote-by">
            {q.author.trim() && <span>— {q.author}</span>} <Stars n={q.stars} />
        </p>
    );
    return (
        <>
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            <figure className={`lp-item lp-quote-lead ${centered ? 'text-center mx-auto' : ''}`}>
                <blockquote><p className="menu-h">“{first.text}”</p></blockquote>
                <figcaption>{by(first)}</figcaption>
            </figure>
            {rest.length > 0 && (
                <ul className="lp-quotes">
                    {rest.map((q, i) => (
                        <li key={i} className="lp-item" style={{ ['--i' as any]: i + 1 }}>
                            <blockquote><p style={{ whiteSpace: 'pre-line' }}>“{q.text}”</p></blockquote>
                            {by(q)}
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
};

const HoursView: React.FC<ViewProps<HoursSection>> = ({ s, c, centered }) => {
    const hasAny = s.days.some(d => d.closed || d.text.trim());
    if (!hasAny) return null;
    const today = (new Date().getDay() + 6) % 7;
    return (
        // Orario stampato come sulla porta: giorno, puntini, ore. Niente riquadro.
        <div className={`max-w-xl ${centered ? 'mx-auto' : ''}`}>
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            <dl className="lp-timetable">
                {s.days.map((d, i) => (
                    <div key={i} className={`lp-item ${i === today ? 'is-today' : ''}`} style={{ ['--i' as any]: i }}>
                        <dt>{WEEKDAYS[i]}{i === today && <span className="lp-today"> · oggi</span>}</dt>
                        <span className="menu-leader" aria-hidden="true" />
                        <dd style={{ color: d.closed ? 'var(--menu-muted)' : undefined, fontStyle: d.closed ? 'italic' : undefined }}>
                            {d.closed ? 'chiuso' : (d.text.trim() || '—').split(/\s*·\s*/).map((part, k) => (
                                <React.Fragment key={k}>{k > 0 && ' · '}<span>{part}</span></React.Fragment>
                            ))}
                        </dd>
                    </div>
                ))}
            </dl>
            {s.note.trim() && <p className="mt-4" style={{ color: 'var(--menu-muted)', fontSize: '0.95rem' }}>{s.note}</p>}
        </div>
    );
};

const LocationView: React.FC<ViewProps<LocationSection>> = ({ s, c, centered }) => {
    const address = c.p.address.trim();
    if (!address) return null;
    return (
        <div className={`grid grid-cols-1 ${s.showMap ? 'md:grid-cols-2' : ''} gap-8 items-center`}>
            <div className={`lp-item ${centered && !s.showMap ? 'text-center' : ''}`}>
                {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered && !s.showMap} />}
                <p className={`flex items-start gap-2 ${centered && !s.showMap ? 'justify-center' : ''}`} style={{ fontSize: '1.15rem' }}>
                    <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" aria-hidden="true" style={{ color: 'var(--menu-emph)' }} />
                    <span>{address}</span>
                </p>
                {s.text.trim() && <p className="mt-3" style={{ color: 'var(--menu-muted)', whiteSpace: 'pre-line' }}>{s.text}</p>}
                <div className="mt-6">
                    <Btn variant="secondary" href={mapsSearchUrl(address)}>Apri in Google Maps</Btn>
                </div>
            </div>
            {s.showMap && (
                <div className="lp-item relative overflow-hidden" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--menu-radius)', border: '1px solid var(--menu-border)', ['--i' as any]: 1 }}>
                    <iframe
                        src={mapsEmbedUrl(address)}
                        title={`Mappa: ${address}`}
                        className="absolute inset-0 w-full h-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                    />
                </div>
            )}
        </div>
    );
};

const ReservationsView: React.FC<ViewProps<ReservationsSection>> = ({ s, c, centered }) => {
    const [open, setOpen] = useState(false);
    if (!c.bookingOn) return null;
    const showForm = s.mode === 'form' || open;
    return (
        <div className={`${c.t.look.width === 'narrow' ? 'max-w-2xl' : 'max-w-3xl'} mx-auto`}>
            <SectionTitle eyebrow={s.eyebrow} title={s.title.trim() || 'Prenota un tavolo'} centered={centered} />
            {s.text.trim() && (
                <p className={`-mt-4 mb-6 ${centered ? 'text-center' : ''}`} style={{ color: 'var(--menu-muted)', fontSize: '0.92rem' }}>{s.text}</p>
            )}
            {showForm ? (
                <div className="lp-item p-5 md:p-8" style={{ ...cardStyle(c.g, c.t.look), background: 'var(--menu-card)' }}>
                    <BookingForm localname={c.p.localname} />
                </div>
            ) : (
                <div className={centered ? 'text-center' : ''}>
                    <Btn onClick={() => setOpen(true)}>Prenota ora</Btn>
                </div>
            )}
        </div>
    );
};

const socialBtn: React.CSSProperties = { minHeight: 44, border: '1px solid var(--menu-rule)', borderRadius: 'var(--lp-btn-radius, var(--menu-radius))', fontSize: '0.9rem' };

const ContactView: React.FC<ViewProps<ContactSection>> = ({ s, c, centered }) => {
    const p = c.p;
    const tel = telHref(p.phone);
    const wa = whatsappHref(p.whatsapp);
    const mail = mailHref(s.email);
    const socials = [
        { href: safeHttpsUrl(p.instagramUrl), label: 'Instagram', icon: <IgIcon /> },
        { href: safeHttpsUrl(p.facebookUrl), label: 'Facebook', icon: <FbIcon /> },
        { href: safeHttpsUrl(p.tiktokUrl), label: 'TikTok', icon: <TkIcon /> },
        { href: safeHttpsUrl(s.tripadvisorUrl), label: 'TripAdvisor', icon: <ExternalLink className="w-4 h-4" aria-hidden="true" /> },
    ].filter(x => !!x.href);
    const hours = s.showHours ? p.hours : '';
    if (!p.address && !hours && !tel && !wa && !mail && !socials.length) return null;

    const item = (key: string, icon: React.ReactNode, label: string, value: React.ReactNode, i: number) => (
        <div key={key} className="lp-item py-4" style={{ borderTop: '1px solid var(--menu-border)', ['--i' as any]: i }}>
            <dt className={`menu-label flex items-center gap-2 ${centered ? 'justify-center' : ''}`}>{icon} {label}</dt>
            <dd className="mt-1.5" style={{ fontSize: '1.02rem' }}>{value}</dd>
        </div>
    );
    const rows: React.ReactNode[] = [];
    if (p.address) rows.push(item('a', <MapPin className="w-3.5 h-3.5" aria-hidden="true" />, 'Indirizzo',
        <a className="menu-focus underline underline-offset-4" style={{ textDecorationColor: 'var(--menu-rule)' }} href={mapsSearchUrl(p.address)} target="_blank" rel="noopener noreferrer">{p.address}</a>, rows.length));
    if (hours) rows.push(item('h', <Clock className="w-3.5 h-3.5" aria-hidden="true" />, 'Orari', hours, rows.length));
    if (tel) rows.push(item('t', <Phone className="w-3.5 h-3.5" aria-hidden="true" />, 'Telefono', <a className="menu-focus" href={tel}>{p.phone}</a>, rows.length));
    if (wa) rows.push(item('w', <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />, 'WhatsApp', <a className="menu-focus" href={wa} target="_blank" rel="noopener noreferrer">{p.whatsapp}</a>, rows.length));
    if (mail) rows.push(item('m', <Mail className="w-3.5 h-3.5" aria-hidden="true" />, 'Email', <a className="menu-focus" href={mail}>{s.email.trim()}</a>, rows.length));

    return (
        <>
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            {rows.length > 0 && <dl className={`grid grid-cols-1 sm:grid-cols-2 gap-x-10 ${centered ? 'text-center' : ''}`}>{rows}</dl>}
            {socials.length > 0 && (
                <div className={`mt-6 flex flex-wrap gap-2 ${centered ? 'justify-center' : ''}`}>
                    {socials.map(x => (
                        <a key={x.label} className="menu-focus inline-flex items-center gap-2 px-4" style={socialBtn} href={x.href!} target="_blank" rel="noopener noreferrer">
                            {x.icon} {x.label}
                        </a>
                    ))}
                </div>
            )}
        </>
    );
};

const TextView: React.FC<ViewProps<TextSection>> = ({ s, centered }) => {
    if (!s.title.trim() && !s.text.trim()) return null;
    return (
        <div className={`max-w-3xl ${centered ? 'mx-auto text-center' : ''}`}>
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            <div className={s.title.trim() ? '-mt-2' : ''} style={{ fontSize: '1.05rem', lineHeight: 1.75, color: 'var(--menu-muted)' }}>
                <Paragraphs text={s.text} />
            </div>
        </div>
    );
};

const VideoView: React.FC<ViewProps<VideoSection>> = ({ s, centered }) => {
    const embed = toVideoEmbed(s.videoUrl);
    if (!embed) return null;
    return (
        <div className="max-w-4xl mx-auto">
            {s.title.trim() && <SectionTitle eyebrow={s.eyebrow} title={s.title} centered={centered} />}
            <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 9', borderRadius: 'var(--menu-radius)', background: '#000' }}>
                <iframe
                    src={embed}
                    title={s.title.trim() || 'Video'}
                    className="absolute inset-0 w-full h-full border-0"
                    loading="lazy"
                    allow="encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                />
            </div>
            {s.caption.trim() && <p className={`mt-3 text-sm ${centered ? 'text-center' : ''}`} style={{ color: 'var(--menu-muted)' }}>{s.caption}</p>}
        </div>
    );
};

const CategoriesView: React.FC<ViewProps<CategoriesSection>> = ({ s, c, centered }) => {
    const visible = c.p.categories.filter(x => x.id > 0 && x.available);
    if (!visible.length) return null;
    return (
        <>
            <SectionTitle eyebrow={s.eyebrow} title={s.title.trim() || c.p.sectionMenuTitle || 'Il menù'} centered={centered} />
            <ClientCategoriesList categories={c.p.categories} onSelectCategory={id => c.p.navigate(`/${c.p.localname}/Products/${id}`)} />
            {s.showButton && (
                <div className={`mt-8 ${centered ? 'text-center' : ''}`}>
                    <Btn variant="secondary" onClick={c.p.goToMenu}>Apri il menù completo</Btn>
                </div>
            )}
        </>
    );
};

const TickerView: React.FC<{ c: Ctx; centered: boolean }> = ({ c, centered }) => {
    const visible = c.p.categories.filter(x => x.id > 0 && x.available);
    if (!visible.length) return null;
    if (c.t.look.ticker === 'marquee') {
        return (
            <div className="overflow-hidden py-3" style={{ background: 'var(--menu-secondary)', color: 'var(--menu-secondary-text)' }} aria-hidden="true">
                <div className="whitespace-nowrap inline-flex menu-marquee">
                    {[...visible, ...visible, ...visible, ...visible].map((x, i) => (
                        <span key={i} className="menu-h inline-flex items-center" style={{ color: 'inherit', fontSize: '1.15rem', padding: '0 18px' }}>
                            {x.name}
                            <span style={{ marginLeft: 36, opacity: 0.5 }}>/</span>
                        </span>
                    ))}
                </div>
            </div>
        );
    }
    return (
        <nav aria-label="Categorie" className={`${c.wrap} py-5`}>
            <ul className={`flex flex-wrap gap-x-1 gap-y-1 ${centered ? 'justify-center' : ''}`}>
                {visible.map((x, i) => (
                    <li key={x.id} className="flex items-center">
                        {i > 0 && <span aria-hidden="true" style={{ color: 'var(--menu-rule)', padding: '0 4px' }}>·</span>}
                        <button
                            type="button"
                            onClick={() => c.p.navigate(`/${c.p.localname}/Products/${x.id}`)}
                            className="menu-focus"
                            style={{ minHeight: 40, padding: '0 6px', fontSize: '0.92rem', color: 'var(--menu-text)', fontFamily: 'var(--menu-font-body)' }}
                        >
                            {x.name}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

const AnnouncementBar: React.FC<{ s: AnnouncementSection; t: MenuTokens }> = ({ s, t }) => {
    if (!s.text.trim()) return null;
    const bg = validHex(s.bgColor) || t.secondary;
    const fg = validHex(s.textColor) || (validHex(s.bgColor) ? (isDarkColor(bg) ? '#ffffff' : '#141414') : t.secondaryText);
    const href = safeHttpsUrl(s.href);
    return (
        <div id={`sec-${s.id}`} role="region" aria-label="Avviso" style={{ background: bg, color: fg }}>
            <p className="max-w-6xl mx-auto px-5 py-2.5 text-center text-sm" style={{ fontFamily: 'var(--menu-font-body)', fontWeight: 600 }}>
                <span>{s.text}</span>
                {href && (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="menu-focus underline underline-offset-4 ml-2 whitespace-nowrap" style={{ color: fg }}>
                        {s.linkLabel.trim() || 'Scopri di più'}
                    </a>
                )}
            </p>
        </div>
    );
};

// ─── Formula a prezzo fisso ───────────────────────────────────────────────────

const slotMin = (v: string): number | null => {
    const m = /^(\d{2}):(\d{2})$/.exec(v);
    return m ? +m[1] * 60 + +m[2] : null;
};

interface TimelineRow { label: string; iv: Interval; venue?: boolean }

/**
 * Linea del tempo della serata: una riga per fascia (aperitivo, formula, locale) su un asse orario,
 * con il segno "adesso" se l'ora di Roma cade dentro l'asse. Solo grafica (aria-hidden): gli stessi
 * orari sono scritti come testo sopra.
 */
const OfferTimeline: React.FC<{ rows: TimelineRow[]; now: RomeNow; live: boolean; mainLabel: string }> = ({ rows, now, live, mainLabel }) => {
    const from = Math.floor(Math.min(...rows.map(r => r.iv.start)) / 60) * 60;
    const to = Math.ceil(Math.max(...rows.map(r => r.iv.end)) / 60) * 60;
    const span = Math.max(60, to - from);
    const pct = (m: number) => `${((m - from) / span) * 100}%`;
    const step = span > 8 * 60 ? 120 : 60;
    const ticks: number[] = [];
    for (let m = from; m <= to; m += step) ticks.push(m);
    let nowAbs: number | null = live ? now.min : null;
    if (nowAbs !== null && nowAbs < from && nowAbs + 1440 <= to) nowAbs += 1440;
    if (nowAbs !== null && (nowAbs < from || nowAbs > to)) nowAbs = null;
    return (
        <div className="lp-tl" aria-hidden="true">
            {rows.map((r, i) => {
                const on = nowAbs !== null && nowAbs >= r.iv.start && nowAbs < r.iv.end;
                return (
                    <div key={i} className="lp-tl-row">
                        <span className="lp-tl-label">{r.label}</span>
                        <span className="lp-tl-track">
                            <span
                                className={`lp-tl-bar ${r.label === mainLabel && !r.venue ? 'is-main' : ''} ${r.venue ? 'is-venue' : ''} ${on ? 'is-on' : ''}`}
                                style={{ left: pct(r.iv.start), width: `${((r.iv.end - r.iv.start) / span) * 100}%` }}
                            />
                        </span>
                    </div>
                );
            })}
            <div className="lp-tl-row lp-tl-axis">
                <span className="lp-tl-label" />
                <span className="lp-tl-track">
                    {ticks.map((m, i) => (
                        <span key={m} className={`lp-tl-tick ${i === 0 ? 'is-first' : ''} ${i === ticks.length - 1 && i > 0 ? 'is-last' : ''}`} style={{ left: pct(m) }}>{fmtMin(m).slice(0, 2)}</span>
                    ))}
                    {nowAbs !== null && (
                        <span className="lp-tl-now" style={{ left: pct(nowAbs), ['--rows' as any]: rows.length }}>
                            <span>adesso {fmtMin(nowAbs)}</span>
                        </span>
                    )}
                </span>
            </div>
        </div>
    );
};

const OfferView: React.FC<{ s: OfferSection; c: Ctx }> = ({ s, c }) => {
    const { t, wrap } = c;
    const now = useRomeNow(true);
    const u = imgUrl(s.image?.src);
    const stage = s.layout === 'stage' && !!u;
    const reveal = c.animate && s.style.animation !== 'none' ? s.style.animation : undefined;
    const title = s.title.trim();
    const buttons = s.buttons.map(b => resolveButton(b, c)).filter((b): b is ResolvedButton => !!b);

    // Fasce scritte dal locale + orario di oggi del locale (o del prossimo giorno di apertura)
    const rows: TimelineRow[] = s.slots.map(x => {
        const a = slotMin(x.start), b = slotMin(x.end);
        if (a === null || b === null) return null;
        return { label: x.label.trim() || title || 'Formula', iv: { start: a, end: b <= a ? b + 1440 : b } };
    }).filter((x): x is TimelineRow => !!x);
    const week = c.hoursDays ? weekIntervals(c.hoursDays) : [];
    const todayIvs = week[now.dow] || [];
    let venueIvs: Interval[] = todayIvs;
    for (let i = 1; !venueIvs.length && i <= 7 && week.length; i++) venueIvs = week[(now.dow + i) % 7] || [];
    if (s.venueHours && venueIvs.length) {
        rows.push({ label: 'Il locale', venue: true, iv: { start: Math.min(...venueIvs.map(v => v.start)), end: Math.max(...venueIvs.map(v => v.end)) } });
    }
    // il segno "adesso" solo nei giorni di apertura (o se non si conoscono gli orari)
    const live = !c.hoursDays || todayIvs.length > 0;
    const main = parseRange(s.time);
    const mainOn = !!main && live && inRange(main, now.min);
    // la fascia con lo stesso orario della formula è quella evidenziata nella linea del tempo
    const mainLabel = rows.find(r => !r.venue && main && r.iv.start === main.start && r.iv.end === main.end)?.label || '';

    const meta = (rows.length > 0 || main) && (
        <dl className="lp-offer-meta">
            {rows.length === 0 && main && (
                <div><dt>Orario</dt><dd>{fmtMin(main.start)} – {fmtMin(main.end)}</dd></div>
            )}
            {rows.map((r, i) => (
                <div key={i}>
                    <dt>{r.label}</dt>
                    <dd>
                        {fmtMin(r.iv.start)} – {fmtMin(r.iv.end)}
                        {live && inRange(r.iv, now.min) && <span className="lp-offer-on">in corso</span>}
                    </dd>
                </div>
            ))}
        </dl>
    );

    const priceBlock = (s.price.trim() || buttons.length > 0) && (
        <div className="lp-offer-side">
            {s.price.trim() && (
                <p className="lp-offer-price">
                    <span className="lp-offer-price-big">{s.price}</span>
                    {s.priceNote.trim() && <span className="lp-offer-price-note">{s.priceNote}</span>}
                </p>
            )}
            {buttons.length > 0 && (
                <div className="flex flex-wrap gap-3">
                    {buttons.map((b, i) => (i === 0
                        ? <Btn key={i} onClick={b.onClick} href={b.href}>{b.label}</Btn>
                        : <Btn key={i} variant="ghost" onClick={b.onClick} href={b.href}>{b.label}</Btn>))}
                </div>
            )}
        </div>
    );

    const copy = (
        <div className="lp-offer-copy">
            {s.eyebrow.trim() && <p className="lp-eyebrow">{s.eyebrow}</p>}
            {title && <h2 className="menu-h lp-offer-title">{title}</h2>}
            {s.text.trim() && <div className="lp-offer-text"><Paragraphs text={s.text} /></div>}
            {mainOn && rows.length === 0 && <p className="lp-offer-on lp-offer-on--solo">in corso adesso</p>}
            {meta}
            {rows.length > 0 && <OfferTimeline rows={rows} now={now} live={live} mainLabel={mainLabel} />}
        </div>
    );

    if (stage) {
        return (
            <section id={`sec-${s.id}`} className="lp-offer lp-offer--stage scroll-mt-16">
                <div className="lp-offer-bg" aria-hidden={s.image?.alt ? undefined : true}>
                    <img src={u} alt={s.image?.alt || ''} loading="lazy" />
                </div>
                <div className="lp-offer-scrim" aria-hidden="true" />
                <div data-reveal={reveal} className={`${wrap} lp-offer-in`}>
                    {copy}
                    {priceBlock}
                </div>
            </section>
        );
    }
    return (
        <section id={`sec-${s.id}`} className="lp-offer lp-offer--side scroll-mt-16" style={sectionColors(s.style, t)}>
            <div data-reveal={reveal} className={`${wrap} ${SPACING[s.style.spacing]} lp-offer-grid ${u ? 'has-img' : ''}`}>
                <div>
                    {copy}
                    {priceBlock && <div className="mt-8">{priceBlock}</div>}
                </div>
                {u && (
                    <figure className="lp-offer-photo">
                        <img src={u} alt={s.image?.alt || ''} loading="lazy" />
                    </figure>
                )}
            </div>
        </section>
    );
};

// ─── Barra azioni (telefono) ──────────────────────────────────────────────────

/** Barra fissa in basso sul telefono: Chiama · WhatsApp · Indicazioni · Menù, solo le voci che il locale ha. */
export const ActionBar: React.FC<{ p: LandingProps }> = ({ p }) => {
    const t = useSitoT();
    const tel = telHref(p.phone);
    const wa = whatsappHref(p.whatsapp);
    const address = p.address.trim();
    const items: { key: string; label: string; icon: React.ReactNode; href?: string; onClick?: () => void; external?: boolean }[] = [];
    if (tel) items.push({ key: 'tel', label: t('call'), icon: <Phone aria-hidden="true" />, href: tel });
    if (wa) items.push({ key: 'wa', label: 'WhatsApp', icon: <MessageCircle aria-hidden="true" />, href: wa, external: true });
    if (address) items.push({ key: 'map', label: t('directions'), icon: <MapPin aria-hidden="true" />, href: mapsSearchUrl(address), external: true });
    items.push({ key: 'menu', label: t('menu'), icon: <BookOpen aria-hidden="true" />, onClick: p.goToMenu });
    if (items.length < 2) return null;
    return (
        <>
            {/* spazio in fondo: la barra non copre il piede della pagina */}
            <div className="lp-actionbar-spacer md:hidden" aria-hidden="true" />
            <nav className="lp-actionbar md:hidden" aria-label={t('quickActions')} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
                {items.map(x => (x.href
                    ? <a key={x.key} href={x.href} className="menu-focus" {...(x.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{x.icon}<span>{x.label}</span></a>
                    : <button key={x.key} type="button" onClick={x.onClick} className="menu-focus">{x.icon}<span>{x.label}</span></button>))}
            </nav>
        </>
    );
};

// ─── Pagina ───────────────────────────────────────────────────────────────────

const NO_RULE: LandingSection['type'][] = ['hero', 'ticker', 'features', 'announcement'];

/** Stesse condizioni delle viste che restituiscono null: evita sezioni vuote con solo padding. */
function hasContent(s: LandingSection, c: Ctx): boolean {
    const cats = () => c.p.categories.some(x => x.id > 0 && x.available);
    switch (s.type) {
        case 'about': return !!imgUrl(s.image?.src) || !!s.text.trim();
        case 'gallery': return s.items.some(i => !!imgUrl(i.src));
        case 'features': return s.items.length > 0;
        case 'highlights': return s.productIds.some(id => !!c.products.get(id)?.available);
        case 'testimonials': return s.items.some(x => !!x.text.trim());
        case 'hours': return s.days.some(d => d.closed || !!d.text.trim());
        case 'location': return !!c.p.address.trim();
        case 'reservations': return c.bookingOn;
        case 'contact': return !!(c.p.address || (s.showHours && c.p.hours) || telHref(c.p.phone) || whatsappHref(c.p.whatsapp) || mailHref(s.email)
            || safeHttpsUrl(c.p.instagramUrl) || safeHttpsUrl(c.p.facebookUrl) || safeHttpsUrl(c.p.tiktokUrl) || safeHttpsUrl(s.tripadvisorUrl));
        case 'text': return !!(s.title.trim() || s.text.trim());
        case 'video': return !!toVideoEmbed(s.videoUrl);
        case 'categories': return cats();
        case 'offer': return !!(s.title.trim() || s.text.trim() || s.price.trim() || imgUrl(s.image?.src));
        default: return true;
    }
}

const SectionsLanding: React.FC<Props> = (p) => {
    const t = useMenuLook();
    const { look } = t;
    const { productsMap } = useData();
    const { canOrder } = useCanOrder();
    const g = p.config.global;
    const rootRef = useRef<HTMLDivElement>(null);
    const animate = g.animation !== 'off';
    const ready = useReveal(rootRef, animate, p.config);
    const [showTop, setShowTop] = useState(false);

    const pairing = FONT_PAIRINGS.find(f => f.key === g.fontPairing);
    useEffect(() => {
        if (!pairing) return;
        const id = `lp-fonts2-${pairing.key}`;
        if (document.getElementById(id)) return;
        const href = fontPairingHref(pairing);
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
    }, [pairing]);

    useEffect(() => {
        if (!g.backToTop) return;
        const onScroll = () => setShowTop(window.scrollY > 600);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [g.backToTop]);

    const rootVars = useMemo(() => {
        const v: Record<string, string> = {};
        if (pairing) {
            v['--menu-font-display'] = pairing.display; v['--menu-font-accent'] = pairing.display;
            v['--menu-font-body'] = pairing.body; v['--menu-font-price'] = pairing.body;
        }
        const r = BUTTON_RADIUS[g.buttonShape];
        if (r) v['--lp-btn-radius'] = r;
        return v;
    }, [pairing, g.buttonShape]);

    const enabled = p.config.sections.filter(s => s.enabled);
    const announcements = enabled.filter((s): s is AnnouncementSection => s.type === 'announcement');
    const body = enabled.filter(s => s.type !== 'announcement');
    const reservations = body.find(s => s.type === 'reservations');

    const hoursSec = p.config.sections.find((s): s is HoursSection => s.type === 'hours');
    const c: Ctx = {
        p, t, g,
        wrap: `${look.width === 'narrow' ? 'max-w-3xl' : 'max-w-6xl'} mx-auto px-5 md:px-8`,
        bookingOn: p.showBooking,
        reservationsId: reservations && p.showBooking ? reservations.id : null,
        products: productsMap,
        animate,
        hoursDays: hoursSec ? hoursSec.days : null,
        offer: body.find((s): s is OfferSection => s.type === 'offer') || null,
    };

    // Voci del menu in alto: solo le sezioni presenti
    const navItems: [string, string][] = [];
    const firstOf = (types: LandingSection['type'][]) => body.find(s => types.includes(s.type));
    if (c.offer && c.offer.title.trim() && hasContent(c.offer, c)) navItems.push([c.offer.title.trim().slice(0, 24), c.offer.id]);
    const menuSec = firstOf(['categories', 'highlights']);
    if (menuSec) navItems.push(['Menù', menuSec.id]);
    const aboutSec = firstOf(['about']);
    if (aboutSec) navItems.push(['Chi siamo', aboutSec.id]);
    const whereSec = firstOf(['location', 'contact']);
    if (whereSec) navItems.push(['Dove siamo', whereSec.id]);
    if (c.reservationsId) navItems.push(['Prenota', c.reservationsId]);

    const renderBody = (s: LandingSection, index: number) => {
        if (s.type === 'hero') return <HeroView key={s.id} s={s} c={c} />;
        if (s.type === 'offer') return hasContent(s, c) ? <OfferView key={s.id} s={s} c={c} /> : null;
        const centered = alignOf(s.style.titleAlign, t);
        if (s.type === 'ticker') return <TickerView key={s.id} c={c} centered={centered} />;

        let content: React.ReactNode = null;
        const vp = { c, centered };
        switch (s.type) {
            case 'about': content = <AboutView s={s} {...vp} />; break;
            case 'gallery': content = <GalleryView s={s} {...vp} />; break;
            case 'features': content = <FeaturesView s={s} {...vp} />; break;
            case 'highlights': content = <HighlightsView s={s} {...vp} />; break;
            case 'testimonials': content = <TestimonialsView s={s} {...vp} />; break;
            case 'hours': content = <HoursView s={s} {...vp} />; break;
            case 'location': content = <LocationView s={s} {...vp} />; break;
            case 'reservations': content = <ReservationsView s={s} {...vp} />; break;
            case 'contact': content = <ContactView s={s} {...vp} />; break;
            case 'text': content = <TextView s={s} {...vp} />; break;
            case 'video': content = <VideoView s={s} {...vp} />; break;
            case 'categories': content = <CategoriesView s={s} {...vp} />; break;
        }
        // Sezione senza contenuti (es. galleria senza foto): non lascia spazi vuoti né filetti
        if (!hasContent(s, c)) return null;

        const colors = sectionColors(s.style, t);
        const plainBg = s.style.bg === 'theme' || Object.keys(colors).length === 0;
        const prev = index > 0 ? body[index - 1] : null;
        const showRule = plainBg && prev && (
            g.dividers === 'line' ? true
                : g.dividers === 'template' ? !NO_RULE.includes(s.type)
                    : false
        );
        const reveal = animate && s.style.animation !== 'none' ? s.style.animation : undefined;

        return (
            <section key={s.id} id={`sec-${s.id}`} className="scroll-mt-16" style={colors}>
                {g.dividers === 'wave' && prev && prev.type !== 'hero' && plainBg && <div className={c.wrap}><Wave /></div>}
                <div className={`${c.wrap} ${SPACING[s.style.spacing]}`}>
                    {showRule && (g.dividers === 'line'
                        ? <div className="menu-rule menu-rule--hairline mb-10" aria-hidden="true" />
                        : <MenuRule className="mb-10" />)}
                    <div data-reveal={reveal}>{content}</div>
                </div>
            </section>
        );
    };

    return (
        <div
            ref={rootRef}
            className={`menu-page min-h-screen overflow-x-hidden ${ready ? 'lp-anim' : ''} ${g.actionBar ? 'lp-has-bar' : ''}`}
            data-lp-intensity={g.animation}
            style={{ ...(p.pageBgGradient ? { background: p.pageBgGradient } : {}), ...rootVars } as React.CSSProperties}
        >
            {announcements.map(a => <AnnouncementBar key={a.id} s={a} t={t} />)}

            {/* Barra superiore */}
            <header className="sticky top-0 z-40 menu-page" style={{ borderBottom: '1px solid var(--menu-rule)', ...(p.pageBgGradient ? { background: 'var(--menu-bg)' } : {}) }}>
                <div className={`${look.width === 'narrow' ? 'max-w-5xl' : 'max-w-6xl'} mx-auto px-5 md:px-8 h-[60px] flex items-center justify-between gap-4`}>
                    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="menu-focus flex items-center gap-3 min-w-0" aria-label={`${p.name}, torna su`}>
                        {p.logoImg && <img src={p.logoImg} alt="" className="w-9 h-9 object-cover flex-shrink-0" style={{ borderRadius: 'var(--menu-radius)' }} />}
                        <span className="menu-h truncate" style={{ fontSize: '1.2rem', lineHeight: 1.2 }}>{p.name}</span>
                    </button>
                    <nav className="flex items-center gap-1" aria-label="Sezioni">
                        {navItems.map(([label, id]) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => p.scrollTo(`sec-${id}`)}
                                className="menu-focus hidden md:inline-flex items-center px-3"
                                style={{ minHeight: 44, fontSize: '0.88rem', color: 'var(--menu-text)', fontFamily: 'var(--menu-font-body)' }}
                            >
                                {label}
                            </button>
                        ))}
                        <span className="ml-2"><Btn onClick={p.goToMenu}>{canOrder ? 'Ordina' : 'Menù'}</Btn></span>
                    </nav>
                </div>
            </header>

            {g.dividers === 'template' && look.divider === 'checker' && <MenuRule />}

            {body.map(renderBody)}

            {/* Piede */}
            <footer className="mt-8">
                {g.dividers !== 'none' && (g.dividers === 'wave' ? <Wave /> : <MenuRule />)}
                <div className={`${c.wrap} py-10 ${look.align === 'center' ? 'text-center' : ''}`}>
                    <p className="menu-h" style={{ fontSize: '1.6rem', textAlign: look.align === 'center' ? 'center' : 'left' }}>{p.name}</p>
                    {(p.address || p.phone) && (
                        <p className="mt-2" style={{ color: 'var(--menu-muted)', fontSize: '0.88rem' }}>{[p.address, p.phone].filter(Boolean).join('  ·  ')}</p>
                    )}
                    {legalLine(p.legalName, p.vatNumber) && (
                        <p className="mt-2" style={{ color: 'var(--menu-muted)', fontSize: '0.8rem' }}>{legalLine(p.legalName, p.vatNumber)}</p>
                    )}
                    <p className="mt-6" style={{ color: 'var(--menu-muted)', fontSize: '0.75rem' }}>
                        © {new Date().getFullYear()} {p.name} · Powered by AxiomGroup
                    </p>
                </div>
            </footer>

            {g.actionBar && <ActionBar p={p} />}

            {g.backToTop && showTop && (
                <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    aria-label="Torna su"
                    className={`menu-focus fixed right-5 z-40 w-12 h-12 inline-flex items-center justify-center shadow-lg ${g.actionBar ? 'lp-totop--bar' : 'bottom-5'}`}
                    style={{ background: 'var(--menu-accent)', color: 'var(--menu-accent-text)', borderRadius: 'var(--lp-btn-radius, 999px)' }}
                >
                    <ArrowUp className="w-5 h-5" />
                </button>
            )}
        </div>
    );
};

export default SectionsLanding;
