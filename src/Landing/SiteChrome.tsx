import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AI_NAME, BRAND_NAME, COMPANY_LEGAL, COMPANY_NAME, CONTACT_EMAIL } from './brand';
import { Wordmark } from './BrandMark';
import { SEO_PAGES } from './seo';
import { type Lang, alternatePath, homePath, useLang } from './lang';
import ManageCookiesLink from '../Components/CookieConsent/ManageCookiesLink';
import { setUiLang, suggestUiLang } from '../uiLang';

/**
 * Intestazione e piè di pagina del sito vetrina, condivisi tra le home (/ e /en) e le pagine
 * dedicate. Fuori dalla home i link alle sezioni puntano a "<home>#sezione".
 */
const COPY = {
    it: {
        nav: [
            { id: 'serata', label: 'Come funziona' },
            { id: 'funzioni', label: 'Funzioni' },
            { id: 'axiomai', label: AI_NAME },
            { id: 'pagamenti', label: 'Pagamenti' },
            { id: 'prezzi', label: 'Prezzi' },
            { id: 'faq', label: 'Domande' },
        ],
        contacts: 'Contatti',
        sections: 'Sezioni',
        login: 'Accedi',
        demo: 'Richiedi una demo',
        open: 'Apri il menu',
        close: 'Chiudi il menu',
        backTop: `${BRAND_NAME}, torna all'inizio`,
        home: `${BRAND_NAME}, home`,
        tagline: `Menu digitale e gestionale per ristoranti, pizzerie, bar e pub. Con ${AI_NAME} integrata. Un prodotto ${COMPANY_NAME}.`,
        product: 'Prodotto',
        how: 'Come funziona',
        features: 'Funzioni',
        prices: 'Prezzi',
        guides: 'Guide',
        signup: 'Registra il locale',
        legal: 'Legale',
        privacy: 'Privacy policy',
        cookies: 'Cookie policy',
        brandOf: 'un brand di',
        vat: 'P.IVA',
        langLabel: 'Lingua',
        manage: 'Gestisci cookie',
    },
    en: {
        nav: [
            { id: 'serata', label: 'How it works' },
            { id: 'funzioni', label: 'Features' },
            { id: 'axiomai', label: AI_NAME },
            { id: 'pagamenti', label: 'Payments' },
            { id: 'prezzi', label: 'Pricing' },
            { id: 'faq', label: 'FAQ' },
        ],
        contacts: 'Contact',
        sections: 'Sections',
        login: 'Log in',
        demo: 'Book a demo',
        open: 'Open menu',
        close: 'Close menu',
        backTop: `${BRAND_NAME}, back to top`,
        home: `${BRAND_NAME}, home`,
        tagline: `Digital menu and management software for restaurants, pizzerias, bars and pubs. With built-in ${AI_NAME}. A ${COMPANY_NAME} product.`,
        product: 'Product',
        how: 'How it works',
        features: 'Features',
        prices: 'Pricing',
        guides: 'Guides',
        signup: 'Sign up your venue',
        legal: 'Legal',
        privacy: 'Privacy policy',
        cookies: 'Cookie policy',
        brandOf: 'a brand of',
        vat: 'VAT no.',
        langLabel: 'Language',
        manage: 'Manage cookies',
    },
} as const;

const hrefFor = (onHome: boolean, lang: Lang, id: string) => (onHome ? `#${id}` : `${homePath(lang)}#${id}`);

/** IT · EN: porta alla stessa pagina nell'altra lingua. */
export const LangSwitch: React.FC<{ className?: string }> = ({ className = '' }) => {
    const lang = useLang();
    const { pathname } = useLocation();
    return (
        <nav aria-label={COPY[lang].langLabel} className={`lang-switch ${className}`}>
            {(['it', 'en'] as const).map(l => (
                l === lang
                    ? <span key={l} aria-current="true" lang={l}>{l.toUpperCase()}</span>
                    : <Link key={l} to={alternatePath(pathname, l)} hrefLang={l} lang={l} onClick={() => setUiLang(l)}
                            aria-label={l === 'en' ? 'English' : 'Italiano'}>{l.toUpperCase()}</Link>
            ))}
        </nav>
    );
};

export const SiteHeader: React.FC<{ onHome?: boolean }> = ({ onHome = false }) => {
    const lang = useLang();
    const c = COPY[lang];
    const [open, setOpen] = useState(false);
    const [solid, setSolid] = useState(!onHome);

    // Chi arriva dal sito in inglese trova anche login e dashboard in inglese (se non ha mai scelto)
    useEffect(() => { if (lang === 'en') suggestUiLang('en'); }, [lang]);

    useEffect(() => {
        if (!onHome) return;
        const onScroll = () => setSolid(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [onHome]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    const isSolid = solid || open;
    const contact = hrefFor(onHome, lang, 'contatti');

    return (
        <header className={`site-header ${isSolid ? 'is-solid' : ''}`}>
            <div className="wrap flex h-[68px] items-center justify-between gap-6">
                <a href={onHome ? '#top' : homePath(lang)} aria-label={onHome ? c.backTop : c.home} className="shrink-0">
                    <Wordmark size={25} animated tone={isSolid ? 'dark' : 'light'} />
                </a>
                <nav aria-label={c.sections} className="hidden lg:block">
                    <ul className="flex items-center gap-7">
                        {c.nav.map(n => <li key={n.id}><a href={hrefFor(onHome, lang, n.id)} className="nav-a">{n.label}</a></li>)}
                    </ul>
                </nav>
                <div className="hidden lg:flex items-center gap-2">
                    <LangSwitch className="mr-2" />
                    <Link to="/login" className="btn btn-sm btn-line">{c.login}</Link>
                    <a href={contact} className="btn btn-sm btn-orange">{c.demo}</a>
                </div>
                <div className="lg:hidden flex items-center gap-1">
                    <LangSwitch />
                    <button
                        type="button"
                        className="-mr-2 grid h-11 w-11 place-items-center rounded-full"
                        aria-expanded={open}
                        aria-controls="lp-mobile-nav"
                        aria-label={open ? c.close : c.open}
                        onClick={() => setOpen(o => !o)}
                    >
                        {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
                    </button>
                </div>
            </div>
            {open && (
                <nav id="lp-mobile-nav" aria-label={c.sections} className="lg:hidden border-t border-[var(--rule)] bg-[var(--cream)] max-h-[calc(100svh-68px)] overflow-y-auto">
                    <ul className="wrap py-3">
                        {[...c.nav, { id: 'contatti', label: c.contacts }].map(n => (
                            <li key={n.id}>
                                <a href={hrefFor(onHome, lang, n.id)} onClick={() => setOpen(false)}
                                   className="flex items-center justify-between py-3.5 border-b border-[var(--rule)] text-[20px] font-extrabold"
                                   style={{ fontFamily: 'var(--f-display)' }}>
                                    {n.label}<ArrowRight size={18} className="text-[var(--orange-text)]" aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                        <li className="flex gap-2 py-5">
                            <Link to="/login" className="btn btn-line flex-1">{c.login}</Link>
                            <a href={contact} onClick={() => setOpen(false)} className="btn btn-orange flex-1">{c.demo}</a>
                        </li>
                    </ul>
                </nav>
            )}
        </header>
    );
};

export const SiteFooter: React.FC<{ onHome?: boolean }> = ({ onHome = false }) => {
    const lang = useLang();
    const c = COPY[lang];
    const year = new Date().getFullYear();
    return (
        <footer className="on-night">
            <div className="wrap pt-14 pb-8">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-span-4">
                        <Wordmark size={34} tone="light" />
                        <p className="mt-5 max-w-[340px] text-[15px] text-[var(--on-night-2)]">{c.tagline}</p>
                        <LangSwitch className="mt-5 is-night" />
                    </div>
                    <nav aria-label={c.product} className="lg:col-span-3 lg:col-start-6">
                        <p className="label mb-3 !text-[var(--on-night-2)]">{c.product}</p>
                        <ul className="space-y-2 text-[15px]">
                            <li><a href={hrefFor(onHome, lang, 'serata')} className="link-u">{c.how}</a></li>
                            <li><a href={hrefFor(onHome, lang, 'funzioni')} className="link-u">{c.features}</a></li>
                            <li><a href={hrefFor(onHome, lang, 'prezzi')} className="link-u">{c.prices}</a></li>
                            {SEO_PAGES[lang].map(p => <li key={p.path}><Link to={p.path} className="link-u">{p.label}</Link></li>)}
                            <li><Link to={lang === 'en' ? '/en/guides' : '/guide'} className="link-u">{c.guides}</Link></li>
                            <li><Link to="/signup" className="link-u">{c.signup}</Link></li>
                            <li><Link to="/login" className="link-u">{c.login}</Link></li>
                        </ul>
                    </nav>
                    <nav aria-label={c.legal} className="lg:col-span-2">
                        <p className="label mb-3 !text-[var(--on-night-2)]">{c.legal}</p>
                        <ul className="space-y-2 text-[15px]">
                            <li><Link to={lang === 'en' ? '/en/privacy' : '/privacy'} className="link-u">{c.privacy}</Link></li>
                            <li><Link to={lang === 'en' ? '/en/cookie-policy' : '/cookie-policy'} className="link-u">{c.cookies}</Link></li>
                            <li><ManageCookiesLink className="link-u text-left">{c.manage}</ManageCookiesLink></li>
                        </ul>
                    </nav>
                    <div className="lg:col-span-3">
                        <p className="label mb-3 !text-[var(--on-night-2)]">{c.contacts}</p>
                        <p className="text-[15px]"><a href={`mailto:${CONTACT_EMAIL}`} className="link-u break-all">{CONTACT_EMAIL}</a></p>
                    </div>
                </div>
                <div className="mt-12 border-t border-[var(--on-night-rule)] pt-6 flex flex-col gap-1 sm:flex-row sm:justify-between text-[13px] text-[var(--on-night-2)]">
                    <span>© {year} {COMPANY_LEGAL.tradeName}, {c.brandOf} {COMPANY_LEGAL.holder}</span>
                    <span>{COMPANY_LEGAL.address} · {c.vat} {COMPANY_LEGAL.vat}</span>
                </div>
            </div>
        </footer>
    );
};
