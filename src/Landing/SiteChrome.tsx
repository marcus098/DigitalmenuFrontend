import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AI_NAME, BRAND_NAME, COMPANY_LEGAL, COMPANY_NAME, CONTACT_EMAIL } from './brand';
import { Wordmark } from './BrandMark';
import { SEO_PAGES } from './seo';
import ManageCookiesLink from '../Components/CookieConsent/ManageCookiesLink';

/**
 * Intestazione e piè di pagina del sito vetrina, condivisi tra la home e le pagine dedicate
 * (/menu-digitale, /ordini-al-tavolo, /gestionale-ristorante). Fuori dalla home i link alle
 * sezioni puntano a "/#sezione".
 */
const NAV = [
    { id: 'serata', label: 'Come funziona' },
    { id: 'funzioni', label: 'Funzioni' },
    { id: 'axiomai', label: AI_NAME },
    { id: 'pagamenti', label: 'Pagamenti' },
    { id: 'prezzi', label: 'Prezzi' },
    { id: 'faq', label: 'Domande' },
];

const hrefFor = (onHome: boolean, id: string) => (onHome ? `#${id}` : `/#${id}`);

export const SiteHeader: React.FC<{ onHome?: boolean }> = ({ onHome = false }) => {
    const [open, setOpen] = useState(false);
    const [solid, setSolid] = useState(!onHome);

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
    const contact = hrefFor(onHome, 'contatti');

    return (
        <header className={`site-header ${isSolid ? 'is-solid' : ''}`}>
            <div className="wrap flex h-[68px] items-center justify-between gap-6">
                <a href={onHome ? '#top' : '/'} aria-label={onHome ? `${BRAND_NAME}, torna all'inizio` : `${BRAND_NAME}, home`} className="shrink-0">
                    <Wordmark size={25} animated tone={isSolid ? 'dark' : 'light'} />
                </a>
                <nav aria-label="Sezioni" className="hidden lg:block">
                    <ul className="flex items-center gap-7">
                        {NAV.map(n => <li key={n.id}><a href={hrefFor(onHome, n.id)} className="nav-a">{n.label}</a></li>)}
                    </ul>
                </nav>
                <div className="hidden lg:flex items-center gap-2">
                    <Link to="/login" className="btn btn-sm btn-line">Accedi</Link>
                    <a href={contact} className="btn btn-sm btn-orange">Richiedi una demo</a>
                </div>
                <button
                    type="button"
                    className="lg:hidden -mr-2 grid h-11 w-11 place-items-center rounded-full"
                    aria-expanded={open}
                    aria-controls="lp-mobile-nav"
                    aria-label={open ? 'Chiudi il menu' : 'Apri il menu'}
                    onClick={() => setOpen(o => !o)}
                >
                    {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
                </button>
            </div>
            {open && (
                <nav id="lp-mobile-nav" aria-label="Sezioni" className="lg:hidden border-t border-[var(--rule)] bg-[var(--cream)] max-h-[calc(100svh-68px)] overflow-y-auto">
                    <ul className="wrap py-3">
                        {[...NAV, { id: 'contatti', label: 'Contatti' }].map(n => (
                            <li key={n.id}>
                                <a href={hrefFor(onHome, n.id)} onClick={() => setOpen(false)}
                                   className="flex items-center justify-between py-3.5 border-b border-[var(--rule)] text-[20px] font-extrabold"
                                   style={{ fontFamily: 'var(--f-display)' }}>
                                    {n.label}<ArrowRight size={18} className="text-[var(--orange-text)]" aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                        <li className="flex gap-2 py-5">
                            <Link to="/login" className="btn btn-line flex-1">Accedi</Link>
                            <a href={contact} onClick={() => setOpen(false)} className="btn btn-orange flex-1">Richiedi una demo</a>
                        </li>
                    </ul>
                </nav>
            )}
        </header>
    );
};

export const SiteFooter: React.FC<{ onHome?: boolean }> = ({ onHome = false }) => {
    const year = new Date().getFullYear();
    return (
        <footer className="on-night">
            <div className="wrap pt-14 pb-8">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-span-4">
                        <Wordmark size={34} tone="light" />
                        <p className="mt-5 max-w-[340px] text-[15px] text-[var(--on-night-2)]">
                            Menu digitale e gestionale per ristoranti, pizzerie, bar e pub. Con {AI_NAME} integrata.
                            Un prodotto {COMPANY_NAME}.
                        </p>
                    </div>
                    <nav aria-label="Prodotto" className="lg:col-span-2 lg:col-start-6">
                        <p className="label mb-3 !text-[var(--on-night-2)]">Prodotto</p>
                        <ul className="space-y-2 text-[15px]">
                            <li><a href={hrefFor(onHome, 'serata')} className="link-u">Come funziona</a></li>
                            <li><a href={hrefFor(onHome, 'funzioni')} className="link-u">Funzioni</a></li>
                            <li><a href={hrefFor(onHome, 'prezzi')} className="link-u">Prezzi</a></li>
                            {SEO_PAGES.map(p => <li key={p.path}><Link to={p.path} className="link-u">{p.label}</Link></li>)}
                            <li><Link to="/signup" className="link-u">Registra il locale</Link></li>
                            <li><Link to="/login" className="link-u">Accedi</Link></li>
                        </ul>
                    </nav>
                    <nav aria-label="Note legali" className="lg:col-span-2">
                        <p className="label mb-3 !text-[var(--on-night-2)]">Legale</p>
                        <ul className="space-y-2 text-[15px]">
                            <li><Link to="/privacy" className="link-u">Privacy policy</Link></li>
                            <li><Link to="/cookie-policy" className="link-u">Cookie policy</Link></li>
                            <li><ManageCookiesLink className="link-u text-left" /></li>
                        </ul>
                    </nav>
                    <div className="lg:col-span-3">
                        <p className="label mb-3 !text-[var(--on-night-2)]">Contatti</p>
                        <p className="text-[15px]"><a href={`mailto:${CONTACT_EMAIL}`} className="link-u break-all">{CONTACT_EMAIL}</a></p>
                    </div>
                </div>
                <div className="mt-12 border-t border-[var(--on-night-rule)] pt-6 flex flex-col gap-1 sm:flex-row sm:justify-between text-[13px] text-[var(--on-night-2)]">
                    <span>© {year} {COMPANY_LEGAL.tradeName}, un brand di {COMPANY_LEGAL.holder}</span>
                    <span>{COMPANY_LEGAL.address} · P.IVA {COMPANY_LEGAL.vat}</span>
                </div>
            </div>
        </footer>
    );
};
